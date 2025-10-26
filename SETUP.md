# LocalOracle Setup Guide

## ✅ What's Been Created

### 1. **Next.js Frontend**
- ✅ Project initialized with TypeScript and Tailwind CSS
- ✅ WalletConnect (Reown AppKit) integration
- ✅ Wagmi configuration for Celo networks
- ✅ Web3Provider component with SSR support
- ✅ ConnectButton component with wallet status display

### 2. **Smart Contracts**
- ✅ OracleRegistry.sol - Complete oracle management system
- ✅ MockERC20.sol - For testing
- ✅ Hardhat configuration for Celo networks
- ✅ Comprehensive test suite (16 tests, all passing ✅)
- ✅ Deployment scripts

## 📦 Project Structure

```
localoracle/
├── app/
│   ├── layout.tsx              # Root layout with Web3Provider
│   ├── page.tsx                # Home page
│   ├── globals.css             # Global styles
│   └── providers/
│       └── Web3Provider.tsx    # Wagmi + AppKit setup
├── components/
│   └── ConnectButton.tsx       # Wallet connection UI
├── config/
│   └── wagmi.ts               # Wagmi configuration
├── contracts/
│   ├── OracleRegistry.sol     # Main oracle contract
│   └── mocks/
│       └── MockERC20.sol      # Test token
├── scripts/
│   └── deploy-OracleRegistry.cjs
├── test/
│   └── OracleRegistry.test.cjs  # 16 passing tests
├── hardhat.config.cjs          # Hardhat config
├── .env.local                  # Your environment variables
├── .env.example                # Template
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies

Already done! Dependencies are installed.

### 2. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

### 3. Test Smart Contracts

```bash
# Compile contracts
npm run compile

# Run tests
npm test
```

**Test Results: ✅ 16/16 passing**

## 📝 Environment Variables

Your `.env.local` file is already configured with:

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=1eebe528ca0ce94a99ceaa2e915058d7
NEXT_PUBLIC_CELO_RPC_URL=https://forno.celo.org
NEXT_PUBLIC_ALFAJORES_RPC_URL=https://alfajores-forno.celo-testnet.org
```

**For deployment, add:**
```env
PRIVATE_KEY=your_private_key_here
CELOSCAN_API_KEY=your_api_key_here
```

## 🔧 Smart Contract Deployment

### Local Testing

```bash
npm run deploy:local
```

### Alfajores Testnet

1. Get testnet CELO from [Faucet](https://faucet.celo.org)
2. Add your private key to `.env.local`
3. Deploy:

```bash
npm run deploy:alfajores
```

### Celo Mainnet

```bash
npm run deploy:celo
```

## 📚 Key Components

### WalletConnect Integration

**File:** [config/wagmi.ts](config/wagmi.ts)
- Celo Alfajores (chainId: 44787)
- Celo Mainnet (chainId: 42220)
- Supports MetaMask, WalletConnect, Coinbase Wallet, MiniPay

**How it works:**
1. `wagmiConfig` defines networks and connectors
2. `Web3Provider` wraps app with WagmiProvider
3. `ConnectButton` uses `useAccount` and `useAppKit` hooks
4. SSR-safe with cookie storage

### OracleRegistry Contract

**Features:**
- ✅ Staking system (min 100 cUSD)
- ✅ Reputation scoring (0-100)
- ✅ 4-tier system (Bronze, Silver, Gold, Platinum)
- ✅ Slashing mechanism (10% for poor performance)
- ✅ 7-day withdrawal cooldown
- ✅ Gas optimized (~250k for registration)

**Key Functions:**
```solidity
registerOracle(uint256 _stakeAmount)
addStake(uint256 _amount)
updateReputation(address _oracle, bool _isAccurate)
requestWithdrawal(uint256 _amount)
completeWithdrawal()
```

## 🎨 Frontend Features

### ConnectButton Component

Located at [components/ConnectButton.tsx](components/ConnectButton.tsx)

**Features:**
- Displays connection status
- Shows wallet address (truncated)
- Shows CELO balance
- Connect/disconnect functionality
- Network name display

### Customization

**Theme Colors** ([app/providers/Web3Provider.tsx](app/providers/Web3Provider.tsx#L42-L44)):
```typescript
themeVariables: {
  "--w3m-accent": "#FBCC5C", // Celo yellow
  "--w3m-border-radius-master": "2px",
}
```

## 🧪 Testing

Run the test suite:

```bash
npm test
```

**Test Coverage:**
- ✅ Deployment configuration
- ✅ Oracle registration
- ✅ Stake management
- ✅ Reputation system
- ✅ Slashing mechanism
- ✅ Withdrawal system
- ✅ View functions
- ✅ Access control

## 📖 Next Steps

### 1. Add More Contracts

Create the remaining contracts mentioned in your requirements:
- ReportSubmission.sol
- RewardDistribution.sol
- ReputationSystem.sol

### 2. Build Frontend Pages

- Oracle registration page
- Dashboard for oracles
- Report submission interface
- Leaderboard

### 3. Deploy to Testnet

Test everything on Celo Alfajores before mainnet deployment.

### 4. Add More Features

- Oracle analytics
- Reward claiming UI
- Report verification system
- Admin panel

## 🔗 Useful Links

- **Celo Alfajores Explorer**: https://alfajores.celoscan.io
- **Celo Mainnet Explorer**: https://celoscan.io
- **Celo Faucet**: https://faucet.celo.org
- **WalletConnect Dashboard**: https://cloud.reown.com
- **Celo Docs**: https://docs.celo.org
- **Wagmi Docs**: https://wagmi.sh

## ⚠️ Important Notes

1. **Never commit** `.env.local` to git
2. **Test thoroughly** on Alfajores before mainnet
3. **Verify contracts** on Celoscan after deployment
4. **Use a hardware wallet** for mainnet deployments
5. **Audit contracts** before handling real funds

## 🎉 You're All Set!

Everything is configured and tested. You can now:

1. **Start the dev server**: `npm run dev`
2. **Connect your wallet** at http://localhost:3000
3. **Run tests**: `npm test`
4. **Deploy contracts**: `npm run deploy:alfajores`

Good luck building LocalOracle! 🚀
