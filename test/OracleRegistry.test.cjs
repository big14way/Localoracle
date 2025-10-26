const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("OracleRegistry", function () {
  let oracleRegistry;
  let cUSD;
  let owner;
  let oracle1;
  let oracle2;
  let oracle3;
  let user;

  const MIN_STAKE = ethers.parseEther("100");
  const INITIAL_REPUTATION = 50n;
  const WITHDRAWAL_COOLDOWN = 7 * 24 * 60 * 60; // 7 days
  const SLASH_PERCENTAGE = 10n;

  beforeEach(async function () {
    // Get signers
    [owner, oracle1, oracle2, oracle3, user] = await ethers.getSigners();

    // Deploy mock cUSD
    const MockERC20Factory = await ethers.getContractFactory("MockERC20");
    cUSD = await MockERC20Factory.deploy("Celo Dollar", "cUSD", 18);
    await cUSD.waitForDeployment();

    // Deploy OracleRegistry
    const OracleRegistryFactory = await ethers.getContractFactory("OracleRegistry");
    oracleRegistry = await OracleRegistryFactory.deploy(await cUSD.getAddress());
    await oracleRegistry.waitForDeployment();

    // Distribute cUSD to test accounts
    await cUSD.transfer(oracle1.address, ethers.parseEther("1000"));
    await cUSD.transfer(oracle2.address, ethers.parseEther("1000"));
    await cUSD.transfer(oracle3.address, ethers.parseEther("1000"));
  });

  describe("Deployment", function () {
    it("Should set the correct cUSD address", async function () {
      expect(await oracleRegistry.cUSD()).to.equal(await cUSD.getAddress());
    });

    it("Should set the correct owner", async function () {
      expect(await oracleRegistry.owner()).to.equal(owner.address);
    });

    it("Should have correct constants", async function () {
      expect(await oracleRegistry.MIN_STAKE()).to.equal(MIN_STAKE);
      expect(await oracleRegistry.INITIAL_REPUTATION()).to.equal(INITIAL_REPUTATION);
      expect(await oracleRegistry.WITHDRAWAL_COOLDOWN()).to.equal(WITHDRAWAL_COOLDOWN);
      expect(await oracleRegistry.SLASH_PERCENTAGE()).to.equal(SLASH_PERCENTAGE);
    });

    it("Should initialize with zero oracles", async function () {
      expect(await oracleRegistry.activeOracleCount()).to.equal(0);
      expect(await oracleRegistry.totalStaked()).to.equal(0);
    });
  });

  describe("Oracle Registration", function () {
    it("Should allow registration with minimum stake", async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE);

      await expect(oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE))
        .to.emit(oracleRegistry, "OracleRegistered");

      const oracle = await oracleRegistry.getOracle(oracle1.address);
      expect(oracle.isActive).to.be.true;
      expect(oracle.stakedAmount).to.equal(MIN_STAKE);
      expect(oracle.reputationScore).to.equal(INITIAL_REPUTATION);
      expect(oracle.totalReports).to.equal(0);
      expect(oracle.accurateReports).to.equal(0);
      expect(oracle.tier).to.equal(1); // Silver
    });

    it("Should fail with insufficient stake", async function () {
      const insufficientStake = ethers.parseEther("50");
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), insufficientStake);

      await expect(
        oracleRegistry.connect(oracle1).registerOracle(insufficientStake)
      ).to.be.revertedWith("Insufficient stake");
    });

    it("Should fail if already registered", async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE * 2n);
      await oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE);

      await expect(
        oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE)
      ).to.be.revertedWith("Already registered");
    });

    it("Should update active oracle count and total staked", async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE);
      await cUSD.connect(oracle2).approve(await oracleRegistry.getAddress(), MIN_STAKE);

      await oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE);
      expect(await oracleRegistry.activeOracleCount()).to.equal(1);
      expect(await oracleRegistry.totalStaked()).to.equal(MIN_STAKE);

      await oracleRegistry.connect(oracle2).registerOracle(MIN_STAKE);
      expect(await oracleRegistry.activeOracleCount()).to.equal(2);
      expect(await oracleRegistry.totalStaked()).to.equal(MIN_STAKE * 2n);
    });
  });

  describe("Reputation System", function () {
    beforeEach(async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE);
      await oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE);
    });

    it("Should increase reputation for accurate reports", async function () {
      await oracleRegistry.updateReputation(oracle1.address, true);

      const oracle = await oracleRegistry.getOracle(oracle1.address);
      expect(oracle.reputationScore).to.equal(55); // 50 + 5
      expect(oracle.totalReports).to.equal(1);
      expect(oracle.accurateReports).to.equal(1);
    });

    it("Should decrease reputation for inaccurate reports", async function () {
      await oracleRegistry.updateReputation(oracle1.address, false);

      const oracle = await oracleRegistry.getOracle(oracle1.address);
      expect(oracle.reputationScore).to.equal(40); // 50 - 10
      expect(oracle.totalReports).to.equal(1);
      expect(oracle.accurateReports).to.equal(0);
    });

    it("Should calculate accuracy rate correctly", async function () {
      await oracleRegistry.updateReputation(oracle1.address, true);
      await oracleRegistry.updateReputation(oracle1.address, true);
      await oracleRegistry.updateReputation(oracle1.address, false);

      const accuracyRate = await oracleRegistry.getAccuracyRate(oracle1.address);
      expect(accuracyRate).to.equal(66); // 2/3 = 66%
    });
  });

  describe("Withdrawal System", function () {
    beforeEach(async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE);
      await oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE);
    });

    it("Should allow requesting withdrawal", async function () {
      const withdrawAmount = ethers.parseEther("50");
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), ethers.parseEther("50"));
      await oracleRegistry.connect(oracle1).addStake(withdrawAmount);

      const currentTime = await time.latest();
      await expect(oracleRegistry.connect(oracle1).requestWithdrawal(withdrawAmount))
        .to.emit(oracleRegistry, "WithdrawalRequested")
        .withArgs(oracle1.address, withdrawAmount, currentTime + 1 + WITHDRAWAL_COOLDOWN);
    });

    it("Should complete withdrawal after cooldown", async function () {
      await oracleRegistry.connect(oracle1).requestWithdrawal(MIN_STAKE);

      // Fast forward time
      await time.increase(WITHDRAWAL_COOLDOWN);

      const balanceBefore = await cUSD.balanceOf(oracle1.address);
      await oracleRegistry.connect(oracle1).completeWithdrawal();
      const balanceAfter = await cUSD.balanceOf(oracle1.address);

      expect(balanceAfter - balanceBefore).to.equal(MIN_STAKE);
    });

    it("Should fail if cooldown not finished", async function () {
      await oracleRegistry.connect(oracle1).requestWithdrawal(MIN_STAKE);

      await expect(
        oracleRegistry.connect(oracle1).completeWithdrawal()
      ).to.be.revertedWith("Cooldown not finished");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await cUSD.connect(oracle1).approve(await oracleRegistry.getAddress(), MIN_STAKE);
      await cUSD.connect(oracle2).approve(await oracleRegistry.getAddress(), MIN_STAKE);

      await oracleRegistry.connect(oracle1).registerOracle(MIN_STAKE);
      await oracleRegistry.connect(oracle2).registerOracle(MIN_STAKE);
    });

    it("Should check if oracle is active", async function () {
      expect(await oracleRegistry.isActiveOracle(oracle1.address)).to.be.true;
      expect(await oracleRegistry.isActiveOracle(user.address)).to.be.false;
    });

    it("Should return all oracle addresses", async function () {
      const allOracles = await oracleRegistry.getAllOracles();
      expect(allOracles.length).to.equal(2);
      expect(allOracles).to.include(oracle1.address);
      expect(allOracles).to.include(oracle2.address);
    });
  });
});
