# WalletConnect (Reown AppKit) Integration Guide

## Overview

This project uses **Reown AppKit** (formerly WalletConnect v2) for Web3 wallet integration. This guide explains how it works and best practices.

## Architecture

```
┌─────────────────────────────────────────────┐
│         Next.js Application                 │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │      app/layout.tsx                 │   │
│  │  Wraps entire app                   │   │
│  │         │                            │   │
│  │         ▼                            │   │
│  │  <Web3Provider>                      │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  app/providers/Web3Provider.tsx     │   │
│  │                                      │   │
│  │  • Creates Wagmi Adapter            │   │
│  │  • Initializes AppKit               │   │
│  │  • Provides QueryClient             │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │     config/wagmi.ts                 │   │
│  │                                      │   │
│  │  • Network definitions              │   │
│  │  • RPC endpoints                    │   │
│  │  • Connector configuration          │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  components/ConnectButton.tsx       │   │
│  │                                      │   │
│  │  • useAccount() - connection state  │   │
│  │  • useAppKit() - modal controls     │   │
│  │  • useBalance() - wallet balance    │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

## How It Works

### 1. Configuration Layer ([config/wagmi.ts](config/wagmi.ts))

```typescript
// Define supported networks
export const chains = [celoAlfajores, celo] as const;

// Configure RPC endpoints
export const wagmiConfig = {
  chains,
  transports: {
    [celo.id]: http("https://forno.celo.org"),
    [celoAlfajores.id]: http("https://alfajores-forno.celo-testnet.org"),
  },
  // ... connectors, storage, etc.
};
```

**Key Points:**
- ✅ Defines which blockchains your app supports
- ✅ Specifies RPC endpoints for each network
- ✅ Uses Celo's public RPC (Forno)
- ✅ Exports constants for easy reference

### 2. Provider Layer ([app/providers/Web3Provider.tsx](app/providers/Web3Provider.tsx))

```typescript
// Create Wagmi Adapter
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: true,
});

// Create AppKit instance
createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  // ... features and theme
});

// Wrap app
export function Web3Provider({ children }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

**Key Points:**
- ✅ `WagmiAdapter` connects Wagmi with AppKit
- ✅ `createAppKit` initializes the modal UI
- ✅ `WagmiProvider` provides blockchain connection state
- ✅ `QueryClientProvider` manages async data fetching
- ✅ SSR support enabled for Next.js

### 3. Usage Layer ([components/ConnectButton.tsx](components/ConnectButton.tsx))

```typescript
function ConnectButton() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useAppKit();
  const { data: balance } = useBalance({ address });

  const handleConnect = () => open();
  const handleDisconnect = () => disconnect();

  // ... render UI
}
```

**Available Hooks:**
- `useAccount()` - Connection status, address, chain
- `useBalance()` - Wallet balance
- `useAppKit()` - Modal controls
- `useDisconnect()` - Disconnect function
- `useSwitchChain()` - Network switching
- `useWriteContract()` - Send transactions
- `useReadContract()` - Read contract data

## Supported Wallets

### 1. **WalletConnect**
- Mobile wallets (MetaMask Mobile, Trust Wallet, etc.)
- QR code connection
- Deep linking support

### 2. **Injected Wallets (MetaMask)**
- Browser extensions
- Auto-detected if installed
- Direct connection

### 3. **Coinbase Wallet**
- Both mobile and extension
- Simplified onboarding
- Built-in dApp browser

### 4. **MiniPay (Celo)**
- Celo's mobile wallet
- Integrated with Opera Mini
- Popular in emerging markets

## Best Practices

### ✅ DO

1. **Store Project ID in Environment Variables**
   ```env
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id_here
   ```

2. **Enable SSR Support**
   ```typescript
   const wagmiAdapter = new WagmiAdapter({
     ssr: true, // Important for Next.js
   });
   ```

3. **Use Cookie Storage**
   ```typescript
   storage: createStorage({
     storage: cookieStorage, // Persists across page loads
   });
   ```

4. **Handle Connection Errors**
   ```typescript
   try {
     await open();
   } catch (error) {
     console.error("Connection failed:", error);
   }
   ```

5. **Show Loading States**
   ```typescript
   if (isConnecting) return <Spinner />;
   if (isReconnecting) return <div>Reconnecting...</div>;
   ```

### ❌ DON'T

1. **Don't Hardcode Private Keys**
   ```typescript
   // ❌ NEVER DO THIS
   const privateKey = "0x123...";
   ```

2. **Don't Skip Error Handling**
   ```typescript
   // ❌ BAD
   open(); // No error handling

   // ✅ GOOD
   try {
     await open();
   } catch (error) {
     showError(error.message);
   }
   ```

3. **Don't Assume Connection**
   ```typescript
   // ❌ BAD
   const address = useAccount().address;
   sendTransaction(address); // Might be undefined

   // ✅ GOOD
   const { address, isConnected } = useAccount();
   if (isConnected && address) {
     sendTransaction(address);
   }
   ```

4. **Don't Block Rendering on Connection**
   ```typescript
   // ❌ BAD
   if (!isConnected) return null; // Blocks entire page

   // ✅ GOOD
   return (
     <>
       <Header />
       {isConnected ? <Dashboard /> : <ConnectPrompt />}
     </>
   );
   ```

## Managing Wallet State

### Connection State

```typescript
const {
  address,        // Wallet address (0x...)
  isConnected,    // Boolean: connected?
  isConnecting,   // Boolean: connecting?
  isReconnecting, // Boolean: reconnecting?
  isDisconnected, // Boolean: disconnected?
  chain,          // Current chain info
  chainId,        // Current chain ID
} = useAccount();
```

### Network State

```typescript
const {
  chains,         // Available chains
  switchChain,    // Function to switch
  isPending,      // Boolean: switching?
} = useSwitchChain();

// Switch to Celo Mainnet
switchChain({ chainId: 42220 });
```

### Balance State

```typescript
const {
  data: balance,  // Balance object
  isLoading,      // Boolean: loading?
  error,          // Error object
} = useBalance({
  address,
  watch: true,    // Auto-refresh on changes
});

// Access balance
const formattedBalance = formatEther(balance.value);
```

## Transaction Patterns

### Reading Contract Data

```typescript
import { useReadContract } from 'wagmi';

const { data: reputation } = useReadContract({
  address: oracleRegistryAddress,
  abi: oracleRegistryABI,
  functionName: 'getOracle',
  args: [oracleAddress],
});
```

### Writing to Contract

```typescript
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

const { writeContract, data: hash } = useWriteContract();

const registerOracle = async () => {
  const hash = await writeContract({
    address: oracleRegistryAddress,
    abi: oracleRegistryABI,
    functionName: 'registerOracle',
    args: [parseEther("100")],
  });
};

// Wait for confirmation
const { isLoading, isSuccess } = useWaitForTransactionReceipt({
  hash,
});
```

## Customization

### Theme Customization

```typescript
createAppKit({
  themeMode: "light", // or "dark"
  themeVariables: {
    "--w3m-accent": "#FBCC5C",           // Celo yellow
    "--w3m-border-radius-master": "2px",
    "--w3m-font-family": "Inter, sans-serif",
  },
});
```

### Custom Connectors

```typescript
import { metaMask, walletConnect, coinbaseWallet } from 'wagmi/connectors';

const connectors = [
  metaMask(),
  walletConnect({ projectId }),
  coinbaseWallet({ appName: "LocalOracle" }),
];
```

## Debugging

### Enable Logs

```typescript
// In development
if (process.env.NODE_ENV === 'development') {
  window.wagmi = { debug: true };
}
```

### Check Connection Status

```typescript
const { connector, status } = useAccount();

console.log("Connector:", connector?.name);
console.log("Status:", status); // connecting | connected | disconnected
```

### Monitor Events

```typescript
import { watchAccount } from '@wagmi/core';

watchAccount(wagmiConfig, {
  onChange(account) {
    console.log("Account changed:", account);
  },
});
```

## Security Considerations

1. **Project ID Protection**
   - ✅ Use environment variables
   - ✅ Don't expose in client-side code
   - ✅ Rotate if compromised

2. **Transaction Signing**
   - ✅ Always show transaction details
   - ✅ Validate inputs before signing
   - ✅ Use proper error handling

3. **Network Validation**
   - ✅ Check user is on correct network
   - ✅ Prompt to switch if needed
   - ✅ Handle network switch rejections

4. **Data Validation**
   - ✅ Validate wallet addresses
   - ✅ Check transaction status
   - ✅ Handle race conditions

## Common Issues & Solutions

### Issue: "Project ID not set"
**Solution:** Check `.env.local` file:
```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id_here
```

### Issue: "Hydration error"
**Solution:** Ensure SSR is enabled:
```typescript
const wagmiAdapter = new WagmiAdapter({ ssr: true });
```

### Issue: "Wrong network"
**Solution:** Prompt user to switch:
```typescript
if (chain?.id !== celoAlfajores.id) {
  await switchChain({ chainId: celoAlfajores.id });
}
```

### Issue: "Connection closed unexpectedly"
**Solution:** Add reconnection logic:
```typescript
const { isReconnecting } = useAccount();

if (isReconnecting) {
  return <div>Reconnecting to wallet...</div>;
}
```

## Resources

- **Reown Docs**: https://docs.reown.com
- **Wagmi Docs**: https://wagmi.sh
- **Viem Docs**: https://viem.sh
- **Celo Docs**: https://docs.celo.org
- **Example Apps**: https://github.com/reown-com/appkit-examples

## Support

If you encounter issues:
1. Check the [Reown Discord](https://discord.gg/reown)
2. Review [Wagmi GitHub Issues](https://github.com/wevm/wagmi/issues)
3. Search [Celo Forum](https://forum.celo.org)

---

Built with ❤️ using Reown AppKit and Celo
