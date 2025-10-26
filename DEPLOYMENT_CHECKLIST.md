# LocalOracle Deployment Checklist

## 📋 Pre-Deployment Checklist

### Environment Setup
- [x] Next.js project created
- [x] Dependencies installed
- [x] TypeScript configured
- [x] Tailwind CSS set up
- [x] WalletConnect Project ID added to `.env.local`
- [ ] Production environment variables configured

### Smart Contracts
- [x] OracleRegistry.sol written
- [x] MockERC20.sol for testing
- [x] Hardhat configured for Celo
- [x] Contracts compile successfully
- [x] Tests written (16 tests)
- [x] All tests passing ✅
- [ ] Security audit completed
- [ ] Gas optimization verified

### Frontend
- [x] Web3Provider component created
- [x] Wagmi configuration set up
- [x] ConnectButton component
- [x] Home page created
- [ ] Oracle dashboard page
- [ ] Report submission page
- [ ] Admin panel (if needed)

## 🧪 Testnet Deployment (Celo Alfajores)

### 1. Prepare Wallet
```bash
# Get testnet CELO from faucet
# https://faucet.celo.org
```

### 2. Configure Environment
```env
# Add to .env.local
PRIVATE_KEY=your_testnet_private_key_here
CELOSCAN_API_KEY=optional_for_verification
```

### 3. Deploy Contracts
```bash
# Compile contracts
npm run compile

# Run tests one final time
npm test

# Deploy to Alfajores
npm run deploy:alfajores
```

### 4. Verify Contracts
```bash
# After deployment, verify on Celoscan
npx hardhat verify --network alfajores <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

### 5. Test Frontend
```bash
# Start dev server
npm run dev

# Test on http://localhost:3000
# 1. Connect wallet (use Alfajores testnet)
# 2. Try oracle registration
# 3. Test all major functions
```

### 6. Deploy Frontend (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard:
# - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
# - NEXT_PUBLIC_CELO_RPC_URL
# - NEXT_PUBLIC_ALFAJORES_RPC_URL
```

## 🚀 Mainnet Deployment (Celo)

### Pre-Mainnet Checklist
- [ ] All testnet testing completed
- [ ] Smart contracts audited by professional auditor
- [ ] Security review completed
- [ ] Gas costs optimized
- [ ] Documentation complete
- [ ] User testing completed
- [ ] Bug bounty program considered
- [ ] Legal/regulatory review (if applicable)

### 1. Prepare Production Wallet
```bash
# Use hardware wallet (Ledger/Trezor) for mainnet
# Never use same keys as testnet
# Ensure proper key management
```

### 2. Final Security Checks
```bash
# Run final test suite
npm test

# Check for vulnerabilities
npm audit

# Review all contracts one final time
```

### 3. Deploy to Mainnet
```bash
# Update .env.local with mainnet private key
PRIVATE_KEY=your_mainnet_private_key_here

# Deploy
npm run deploy:celo

# IMPORTANT: Save deployment addresses!
```

### 4. Verify on Celoscan
```bash
npx hardhat verify --network celo <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

### 5. Update Frontend
```env
# Update contract addresses in frontend
NEXT_PUBLIC_ORACLE_REGISTRY_ADDRESS=<mainnet_address>
```

### 6. Deploy Production Frontend
```bash
vercel --prod

# Configure production environment variables
```

## 🔒 Post-Deployment Security

### Smart Contract Security
- [ ] Transfer ownership to multisig wallet
- [ ] Set up monitoring/alerts for unusual activity
- [ ] Document all admin functions
- [ ] Create incident response plan
- [ ] Regular security reviews

### Frontend Security
- [ ] Enable HTTPS only
- [ ] Configure CSP headers
- [ ] Set up rate limiting
- [ ] Monitor for suspicious transactions
- [ ] Regular dependency updates

## 📊 Monitoring & Maintenance

### Contract Monitoring
```typescript
// Set up event listeners
contract.on("OracleRegistered", (oracle, amount, timestamp) => {
  console.log(`New oracle: ${oracle}`);
  // Send to analytics/logging service
});
```

### Analytics
- [ ] Set up Mixpanel/Analytics
- [ ] Track wallet connections
- [ ] Monitor transaction success rates
- [ ] Track user engagement

### Maintenance
- [ ] Regular dependency updates
- [ ] Monitor gas prices
- [ ] Review and optimize based on usage
- [ ] Community feedback integration

## 🐛 Incident Response Plan

### If Bug Discovered
1. Assess severity (Critical/High/Medium/Low)
2. If critical, pause contract (if pause function exists)
3. Notify users immediately
4. Deploy fix to testnet
5. Test thoroughly
6. Deploy fix to mainnet
7. Post-mortem analysis

### If Exploit Detected
1. **IMMEDIATE**: Pause contract
2. Contact security team
3. Assess damage
4. Notify affected users
5. Work on fix
6. Compensate users if needed
7. Publish transparent report

## 📝 Documentation Checklist

- [x] README.md
- [x] SETUP.md
- [x] WALLETCONNECT_GUIDE.md
- [ ] API documentation
- [ ] User guide
- [ ] Developer guide
- [ ] FAQ
- [ ] Troubleshooting guide

## 🎯 Launch Checklist

### Pre-Launch
- [ ] All tests passing
- [ ] Security audit complete
- [ ] Contracts deployed to mainnet
- [ ] Contracts verified on explorer
- [ ] Frontend deployed
- [ ] Documentation complete
- [ ] Support channels set up
- [ ] Marketing materials ready

### Launch Day
- [ ] Monitor deployments
- [ ] Watch for errors
- [ ] Engage with early users
- [ ] Collect feedback
- [ ] Fix any immediate issues

### Post-Launch
- [ ] Analyze usage patterns
- [ ] Gather user feedback
- [ ] Plan improvements
- [ ] Regular updates
- [ ] Community building

## 🔗 Important Links

### Testnet
- **Explorer**: https://alfajores.celoscan.io
- **Faucet**: https://faucet.celo.org
- **RPC**: https://alfajores-forno.celo-testnet.org

### Mainnet
- **Explorer**: https://celoscan.io
- **RPC**: https://forno.celo.org
- **Bridge**: https://app.allbridge.io

### Tools
- **Hardhat**: https://hardhat.org
- **Vercel**: https://vercel.com
- **WalletConnect**: https://cloud.reown.com

## 📞 Support Channels

- GitHub Issues: For bug reports
- Discord: For community support
- Email: For security issues
- Twitter: For announcements

---

## Current Status

✅ **READY FOR TESTNET DEPLOYMENT**

Next steps:
1. Get testnet CELO from faucet
2. Add PRIVATE_KEY to .env.local
3. Run: `npm run deploy:alfajores`
4. Test thoroughly on testnet
5. Plan mainnet deployment

**Note**: Do not deploy to mainnet until security audit is complete!
