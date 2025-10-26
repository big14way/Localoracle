# LocalOracle

A decentralized oracle network built on Celo that enables community members to submit real-world information and earn rewards in Celo stablecoins (cUSD, cEUR, cREAL).

## 🌟 Features

- **Oracle Registry**: Stake-based oracle verification with reputation system
- **Multi-Wallet Support**: MetaMask, WalletConnect, Coinbase Wallet, MiniPay
- **Tier System**: Bronze, Silver, Gold, Platinum tiers based on reputation
- **Stablecoin Rewards**: Earn cUSD, cEUR, or cREAL for accurate reports
- **Slashing Protection**: Automated slashing for low-quality submissions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- Celo Alfajores testnet tokens ([Faucet](https://faucet.celo.org))

### Installation

```bash
# Clone the repository
cd localoracle

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your WalletConnect Project ID
```

### Running the Frontend

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Visit [http://localhost:3000](http://localhost:3000)

### Smart Contract Development

```bash
# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to Alfajores testnet
npx hardhat run scripts/deploy-OracleRegistry.ts --network alfajores

# Deploy to Celo mainnet
npx hardhat run scripts/deploy-OracleRegistry.ts --network celo
```

## 📁 Project Structure

```
localoracle/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with Web3Provider
│   ├── page.tsx           # Home page
│   ├── globals.css        # Global styles
│   └── providers/
│       └── Web3Provider.tsx
├── components/            # React components
│   └── ConnectButton.tsx  # Wallet connection component
├── config/
│   └── wagmi.ts          # Wagmi & WalletConnect configuration
├── contracts/            # Solidity smart contracts
│   ├── OracleRegistry.sol
│   └── mocks/
│       └── MockERC20.sol
├── scripts/              # Deployment scripts
│   └── deploy-OracleRegistry.ts
├── test/                 # Contract tests
│   └── OracleRegistry.test.ts
└── hardhat.config.ts     # Hardhat configuration
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file:

```env
# Required
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here

# Optional (for deployment)
PRIVATE_KEY=your_private_key
CELOSCAN_API_KEY=your_celoscan_api_key
```

### Supported Networks

- **Celo Alfajores Testnet** (chainId: 44787)
- **Celo Mainnet** (chainId: 42220)

## 📜 Smart Contracts

### OracleRegistry.sol

Manages verified oracle users with staking and reputation tracking.

**Key Functions:**

- `registerOracle(uint256 _stakeAmount)` - Register as oracle with minimum 100 cUSD stake
- `addStake(uint256 _amount)` - Add additional stake
- `updateReputation(address _oracle, bool _isAccurate)` - Update oracle reputation
- `requestWithdrawal(uint256 _amount)` - Request stake withdrawal (7-day cooldown)
- `completeWithdrawal()` - Complete withdrawal after cooldown

**Oracle Tiers:**

| Tier | Reputation Score | Benefits |
|------|-----------------|----------|
| Bronze | 0-25 | Basic rewards |
| Silver | 26-50 | Standard rewards |
| Gold | 51-75 | Enhanced rewards |
| Platinum | 76-100 | Premium rewards |

**Gas Optimization Notes:**

- Registration: ~250k gas
- Reputation update: ~80k gas
- Withdrawal: ~120k gas

### Celo Stablecoin Addresses

**Alfajores Testnet:**
- cUSD: `0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1`
- cEUR: `0x10c892A6EC43a53E45D0B916B4b7D383B1b78C0F`
- cREAL: `0xE4D517785D091D3c54818832dB6094bcc2744545`

**Mainnet:**
- cUSD: `0x765DE816845861e75A25fCA122bb6898B8B1282a`
- cEUR: `0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73`
- cREAL: `0xe8537a3d056DA446677B9E9d6c5dB704EaAb4787`

## 🧪 Testing

Run comprehensive test suite:

```bash
npx hardhat test
```

Test coverage includes:
- Oracle registration
- Stake management
- Reputation system
- Slashing mechanism
- Withdrawal system
- Access control
- Gas optimization

## 🔐 Security Features

- **ReentrancyGuard**: Protection against reentrancy attacks
- **Access Control**: Owner-only functions for critical operations
- **Slashing**: Automatic penalty for poor performance
- **Withdrawal Cooldown**: 7-day delay prevents rapid exits
- **Minimum Stake**: 100 cUSD requirement ensures commitment

## 🌐 WalletConnect Integration

This project uses **Reown AppKit** (formerly WalletConnect) for Web3 connectivity:

### How It Works

1. **Configuration** ([config/wagmi.ts](config/wagmi.ts))
   - Defines Celo networks (Alfajores & Mainnet)
   - Configures RPC endpoints
   - Sets up wallet connectors (WalletConnect, MetaMask, Coinbase)

2. **Provider Setup** ([app/providers/Web3Provider.tsx](app/providers/Web3Provider.tsx))
   - Creates AppKit instance with Wagmi adapter
   - Wraps app with WagmiProvider and QueryClientProvider
   - Enables SSR support with cookie storage

3. **Wallet Connection** ([components/ConnectButton.tsx](components/ConnectButton.tsx))
   - Uses `useAccount` hook for connection status
   - Displays wallet address and balance
   - Handles connect/disconnect actions

### Best Practices

- ✅ Use environment variables for sensitive data
- ✅ Enable SSR support for Next.js
- ✅ Implement proper error handling
- ✅ Show connection status to users
- ✅ Support multiple wallet types
- ✅ Use TypeScript for type safety

## 📚 Learn More

- [Celo Documentation](https://docs.celo.org)
- [Reown AppKit Docs](https://docs.reown.com/appkit/overview)
- [Wagmi Documentation](https://wagmi.sh)
- [Next.js Documentation](https://nextjs.org/docs)
- [Hardhat Documentation](https://hardhat.org/docs)

## 🤝 Contributing

Contributions welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙋 Support

- GitHub Issues: [Report bugs](https://github.com/yourusername/localoracle/issues)
- Discord: [Join community](https://discord.gg/celo)
- Documentation: [Read the docs](https://docs.localoracle.app)

---

Built with ❤️ on Celo
