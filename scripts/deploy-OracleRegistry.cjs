import { ethers } from "hardhat";

/**
 * Deployment script for OracleRegistry contract
 *
 * Usage:
 * - Local: npx hardhat run scripts/deploy-OracleRegistry.ts
 * - Alfajores: npx hardhat run scripts/deploy-OracleRegistry.ts --network alfajores
 * - Mainnet: npx hardhat run scripts/deploy-OracleRegistry.ts --network celo
 */

async function main() {
  console.log("Starting OracleRegistry deployment...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "CELO\n");

  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("Network:", network.name);
  console.log("Chain ID:", network.chainId.toString(), "\n");

  // cUSD addresses for different networks
  const cUSD_ADDRESSES: { [key: string]: string } = {
    "44787": "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1", // Alfajores
    "42220": "0x765DE816845861e75A25fCA122bb6898B8B1282a", // Celo Mainnet
    "31337": ethers.ZeroAddress, // Local (will deploy mock)
  };

  let cUSDAddress = cUSD_ADDRESSES[network.chainId.toString()];

  // Deploy mock cUSD for local testing
  if (network.chainId.toString() === "31337" || !cUSDAddress) {
    console.log("Deploying mock cUSD token for testing...");
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const mockCUSD = await MockERC20.deploy("Celo Dollar", "cUSD", 18);
    await mockCUSD.waitForDeployment();
    cUSDAddress = await mockCUSD.getAddress();
    console.log("Mock cUSD deployed to:", cUSDAddress, "\n");
  } else {
    console.log("Using existing cUSD at:", cUSDAddress, "\n");
  }

  // Deploy OracleRegistry
  console.log("Deploying OracleRegistry...");
  const OracleRegistry = await ethers.getContractFactory("OracleRegistry");
  const oracleRegistry = await OracleRegistry.deploy(cUSDAddress);

  await oracleRegistry.waitForDeployment();
  const registryAddress = await oracleRegistry.getAddress();

  console.log("OracleRegistry deployed to:", registryAddress);
  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Network:", network.name);
  console.log("Chain ID:", network.chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("cUSD Token:", cUSDAddress);
  console.log("OracleRegistry:", registryAddress);
  console.log("=".repeat(60) + "\n");

  // Verify contract constants
  console.log("Contract Configuration:");
  const minStake = await oracleRegistry.MIN_STAKE();
  const initialRep = await oracleRegistry.INITIAL_REPUTATION();
  const withdrawalCooldown = await oracleRegistry.WITHDRAWAL_COOLDOWN();
  const slashPercent = await oracleRegistry.SLASH_PERCENTAGE();

  console.log("- Min Stake:", ethers.formatEther(minStake), "cUSD");
  console.log("- Initial Reputation:", initialRep.toString());
  console.log("- Withdrawal Cooldown:", (Number(withdrawalCooldown) / 86400).toString(), "days");
  console.log("- Slash Percentage:", slashPercent.toString() + "%");
  console.log("\n");

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    deployer: deployer.address,
    contracts: {
      cUSD: cUSDAddress,
      OracleRegistry: registryAddress,
    },
    timestamp: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber(),
  };

  console.log("Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  console.log("\nDeployment completed successfully!");

  // Verification instructions
  if (network.chainId.toString() === "44787" || network.chainId.toString() === "42220") {
    console.log("\n" + "=".repeat(60));
    console.log("VERIFICATION COMMAND");
    console.log("=".repeat(60));
    console.log(
      `npx hardhat verify --network ${network.name} ${registryAddress} ${cUSDAddress}`
    );
    console.log("=".repeat(60));
  }
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
