// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title OracleRegistry
 * @notice Manages verified oracle users with staking and reputation system
 * @dev Oracles must stake cUSD to participate and maintain reputation scores
 *
 * Key Features:
 * - Oracle registration with staking requirement
 * - Reputation tracking (0-100 score)
 * - Tier-based system (Bronze, Silver, Gold, Platinum)
 * - Slashing mechanism for bad actors
 * - Withdrawal with cooldown period
 */
contract OracleRegistry is Ownable, ReentrancyGuard {

    // ============ Structs ============

    /**
     * @dev Oracle information structure
     * @param isActive Whether the oracle is currently active
     * @param stakedAmount Amount of cUSD staked
     * @param reputationScore Score from 0-100
     * @param totalReports Total number of reports submitted
     * @param accurateReports Number of accurate reports
     * @param registrationTime When oracle registered
     * @param lastReportTime When oracle last submitted a report
     * @param tier Oracle tier level (0=Bronze, 1=Silver, 2=Gold, 3=Platinum)
     */
    struct Oracle {
        bool isActive;
        uint256 stakedAmount;
        uint256 reputationScore;
        uint256 totalReports;
        uint256 accurateReports;
        uint256 registrationTime;
        uint256 lastReportTime;
        OracleTier tier;
    }

    /**
     * @dev Withdrawal request structure
     * @param amount Amount to withdraw
     * @param requestTime When withdrawal was requested
     * @param processed Whether withdrawal has been processed
     */
    struct WithdrawalRequest {
        uint256 amount;
        uint256 requestTime;
        bool processed;
    }

    // ============ Enums ============

    enum OracleTier {
        Bronze,   // 0-25 reputation
        Silver,   // 26-50 reputation
        Gold,     // 51-75 reputation
        Platinum  // 76-100 reputation
    }

    // ============ State Variables ============

    /// @notice Minimum stake required to register as oracle (100 cUSD)
    uint256 public constant MIN_STAKE = 100 * 10**18;

    /// @notice Initial reputation score for new oracles
    uint256 public constant INITIAL_REPUTATION = 50;

    /// @notice Withdrawal cooldown period (7 days)
    uint256 public constant WITHDRAWAL_COOLDOWN = 7 days;

    /// @notice Slash percentage for inaccurate reports (10%)
    uint256 public constant SLASH_PERCENTAGE = 10;

    /// @notice cUSD token contract address (Alfajores testnet)
    IERC20 public immutable cUSD;

    /// @notice Mapping of oracle addresses to their data
    mapping(address => Oracle) public oracles;

    /// @notice Mapping of oracle addresses to withdrawal requests
    mapping(address => WithdrawalRequest) public withdrawalRequests;

    /// @notice Array of all registered oracle addresses
    address[] public oracleAddresses;

    /// @notice Total number of active oracles
    uint256 public activeOracleCount;

    /// @notice Total amount staked across all oracles
    uint256 public totalStaked;

    // ============ Events ============

    event OracleRegistered(
        address indexed oracle,
        uint256 stakedAmount,
        uint256 timestamp
    );

    event OracleDeactivated(
        address indexed oracle,
        uint256 timestamp
    );

    event StakeAdded(
        address indexed oracle,
        uint256 amount,
        uint256 newTotal
    );

    event ReputationUpdated(
        address indexed oracle,
        uint256 oldScore,
        uint256 newScore,
        OracleTier newTier
    );

    event OracleSlashed(
        address indexed oracle,
        uint256 slashedAmount,
        uint256 remainingStake
    );

    event WithdrawalRequested(
        address indexed oracle,
        uint256 amount,
        uint256 availableAt
    );

    event WithdrawalCompleted(
        address indexed oracle,
        uint256 amount
    );

    event TierUpgraded(
        address indexed oracle,
        OracleTier oldTier,
        OracleTier newTier
    );

    // ============ Modifiers ============

    modifier onlyActiveOracle() {
        require(oracles[msg.sender].isActive, "Not an active oracle");
        _;
    }

    modifier onlyRegisteredOracle() {
        require(oracles[msg.sender].registrationTime > 0, "Not registered");
        _;
    }

    // ============ Constructor ============

    /**
     * @notice Initialize the OracleRegistry contract
     * @param _cUSDAddress Address of cUSD token contract
     */
    constructor(address _cUSDAddress) Ownable(msg.sender) {
        require(_cUSDAddress != address(0), "Invalid cUSD address");
        cUSD = IERC20(_cUSDAddress);
    }

    // ============ External Functions ============

    /**
     * @notice Register as a new oracle by staking cUSD
     * @param _stakeAmount Amount of cUSD to stake (must be >= MIN_STAKE)
     */
    function registerOracle(uint256 _stakeAmount) external nonReentrant {
        require(
            oracles[msg.sender].registrationTime == 0,
            "Already registered"
        );
        require(_stakeAmount >= MIN_STAKE, "Insufficient stake");

        // Transfer cUSD from oracle to contract
        require(
            cUSD.transferFrom(msg.sender, address(this), _stakeAmount),
            "Transfer failed"
        );

        // Create oracle record
        oracles[msg.sender] = Oracle({
            isActive: true,
            stakedAmount: _stakeAmount,
            reputationScore: INITIAL_REPUTATION,
            totalReports: 0,
            accurateReports: 0,
            registrationTime: block.timestamp,
            lastReportTime: 0,
            tier: OracleTier.Silver // Start at Silver with 50 reputation
        });

        oracleAddresses.push(msg.sender);
        activeOracleCount++;
        totalStaked += _stakeAmount;

        emit OracleRegistered(msg.sender, _stakeAmount, block.timestamp);
    }

    /**
     * @notice Add more stake to existing oracle account
     * @param _amount Additional amount to stake
     */
    function addStake(uint256 _amount) external onlyRegisteredOracle nonReentrant {
        require(_amount > 0, "Amount must be > 0");

        require(
            cUSD.transferFrom(msg.sender, address(this), _amount),
            "Transfer failed"
        );

        oracles[msg.sender].stakedAmount += _amount;
        totalStaked += _amount;

        emit StakeAdded(msg.sender, _amount, oracles[msg.sender].stakedAmount);
    }

    /**
     * @notice Update oracle reputation (only callable by authorized contracts)
     * @param _oracle Address of oracle to update
     * @param _isAccurate Whether the report was accurate
     */
    function updateReputation(
        address _oracle,
        bool _isAccurate
    ) external onlyOwner {
        require(oracles[_oracle].isActive, "Oracle not active");

        Oracle storage oracle = oracles[_oracle];
        uint256 oldScore = oracle.reputationScore;

        oracle.totalReports++;
        if (_isAccurate) {
            oracle.accurateReports++;
            // Increase reputation (max 100)
            if (oracle.reputationScore < 100) {
                oracle.reputationScore = _min(oracle.reputationScore + 5, 100);
            }
        } else {
            // Decrease reputation (min 0)
            if (oracle.reputationScore >= 10) {
                oracle.reputationScore -= 10;
            } else {
                oracle.reputationScore = 0;
            }

            // Slash stake if reputation drops too low
            if (oracle.reputationScore < 20) {
                _slashOracle(_oracle);
            }
        }

        // Update tier based on new reputation
        OracleTier oldTier = oracle.tier;
        oracle.tier = _calculateTier(oracle.reputationScore);

        oracle.lastReportTime = block.timestamp;

        emit ReputationUpdated(_oracle, oldScore, oracle.reputationScore, oracle.tier);

        if (oracle.tier != oldTier) {
            emit TierUpgraded(_oracle, oldTier, oracle.tier);
        }
    }

    /**
     * @notice Request withdrawal of staked amount
     * @param _amount Amount to withdraw
     */
    function requestWithdrawal(uint256 _amount) external onlyActiveOracle {
        Oracle storage oracle = oracles[msg.sender];

        require(_amount > 0, "Amount must be > 0");
        require(_amount <= oracle.stakedAmount, "Insufficient stake");
        require(
            oracle.stakedAmount - _amount >= MIN_STAKE || _amount == oracle.stakedAmount,
            "Must maintain minimum stake or withdraw all"
        );
        require(
            !withdrawalRequests[msg.sender].processed &&
            withdrawalRequests[msg.sender].requestTime == 0,
            "Withdrawal already pending"
        );

        withdrawalRequests[msg.sender] = WithdrawalRequest({
            amount: _amount,
            requestTime: block.timestamp,
            processed: false
        });

        emit WithdrawalRequested(
            msg.sender,
            _amount,
            block.timestamp + WITHDRAWAL_COOLDOWN
        );
    }

    /**
     * @notice Complete withdrawal after cooldown period
     */
    function completeWithdrawal() external onlyRegisteredOracle nonReentrant {
        WithdrawalRequest storage request = withdrawalRequests[msg.sender];

        require(request.requestTime > 0, "No withdrawal request");
        require(!request.processed, "Already processed");
        require(
            block.timestamp >= request.requestTime + WITHDRAWAL_COOLDOWN,
            "Cooldown not finished"
        );

        Oracle storage oracle = oracles[msg.sender];
        uint256 amount = request.amount;

        oracle.stakedAmount -= amount;
        totalStaked -= amount;

        // Deactivate if withdrawing all stake
        if (oracle.stakedAmount == 0) {
            oracle.isActive = false;
            activeOracleCount--;
            emit OracleDeactivated(msg.sender, block.timestamp);
        }

        request.processed = true;

        require(cUSD.transfer(msg.sender, amount), "Transfer failed");

        emit WithdrawalCompleted(msg.sender, amount);
    }

    /**
     * @notice Deactivate oracle account
     */
    function deactivateOracle() external onlyActiveOracle {
        require(oracles[msg.sender].stakedAmount == 0, "Must withdraw stake first");

        oracles[msg.sender].isActive = false;
        activeOracleCount--;

        emit OracleDeactivated(msg.sender, block.timestamp);
    }

    // ============ View Functions ============

    /**
     * @notice Get oracle information
     * @param _oracle Address of oracle
     * @return Oracle struct
     */
    function getOracle(address _oracle) external view returns (Oracle memory) {
        return oracles[_oracle];
    }

    /**
     * @notice Check if address is active oracle
     * @param _oracle Address to check
     * @return bool indicating if active
     */
    function isActiveOracle(address _oracle) external view returns (bool) {
        return oracles[_oracle].isActive;
    }

    /**
     * @notice Get oracle tier
     * @param _oracle Address of oracle
     * @return OracleTier enum value
     */
    function getOracleTier(address _oracle) external view returns (OracleTier) {
        return oracles[_oracle].tier;
    }

    /**
     * @notice Get oracle accuracy rate
     * @param _oracle Address of oracle
     * @return Accuracy percentage (0-100)
     */
    function getAccuracyRate(address _oracle) external view returns (uint256) {
        Oracle memory oracle = oracles[_oracle];
        if (oracle.totalReports == 0) return 0;
        return (oracle.accurateReports * 100) / oracle.totalReports;
    }

    /**
     * @notice Get all oracle addresses
     * @return Array of oracle addresses
     */
    function getAllOracles() external view returns (address[] memory) {
        return oracleAddresses;
    }

    /**
     * @notice Get active oracles only
     * @return Array of active oracle addresses
     */
    function getActiveOracles() external view returns (address[] memory) {
        address[] memory active = new address[](activeOracleCount);
        uint256 index = 0;

        for (uint256 i = 0; i < oracleAddresses.length; i++) {
            if (oracles[oracleAddresses[i]].isActive) {
                active[index] = oracleAddresses[i];
                index++;
            }
        }

        return active;
    }

    // ============ Internal Functions ============

    /**
     * @notice Slash oracle stake for poor performance
     * @param _oracle Address of oracle to slash
     */
    function _slashOracle(address _oracle) internal {
        Oracle storage oracle = oracles[_oracle];
        uint256 slashAmount = (oracle.stakedAmount * SLASH_PERCENTAGE) / 100;

        if (slashAmount > 0) {
            oracle.stakedAmount -= slashAmount;
            totalStaked -= slashAmount;

            // Transfer slashed amount to contract owner (treasury)
            cUSD.transfer(owner(), slashAmount);

            emit OracleSlashed(_oracle, slashAmount, oracle.stakedAmount);

            // Deactivate if stake falls below minimum
            if (oracle.stakedAmount < MIN_STAKE) {
                oracle.isActive = false;
                activeOracleCount--;
                emit OracleDeactivated(_oracle, block.timestamp);
            }
        }
    }

    /**
     * @notice Calculate tier based on reputation score
     * @param _score Reputation score
     * @return OracleTier enum value
     */
    function _calculateTier(uint256 _score) internal pure returns (OracleTier) {
        if (_score >= 76) return OracleTier.Platinum;
        if (_score >= 51) return OracleTier.Gold;
        if (_score >= 26) return OracleTier.Silver;
        return OracleTier.Bronze;
    }

    /**
     * @notice Return minimum of two numbers
     * @param a First number
     * @param b Second number
     * @return Minimum value
     */
    function _min(uint256 a, uint256 b) internal pure returns (uint256) {
        return a < b ? a : b;
    }
}
