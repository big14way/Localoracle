import { cookieStorage, createStorage, http } from "wagmi";
import { celo, celoAlfajores } from "wagmi/chains";
import { walletConnect, injected, coinbaseWallet } from "wagmi/connectors";

// Get projectId from environment variable
export const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

if (!projectId) {
  throw new Error("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set");
}

// Define metadata for WalletConnect
export const metadata = {
  name: "LocalOracle",
  description: "Decentralized Oracle Network on Celo",
  url: "https://localoracle.app", // Update with your domain
  icons: ["https://avatars.githubusercontent.com/u/37784886"],
};

// Celo networks configuration
export const chains = [celoAlfajores, celo] as const;

// Configure connectors for different wallets
export const wagmiConfig = {
  chains,
  transports: {
    [celo.id]: http("https://forno.celo.org"),
    [celoAlfajores.id]: http("https://alfajores-forno.celo-testnet.org"),
  },
  connectors: [
    // WalletConnect connector
    walletConnect({
      projectId,
      metadata,
      showQrModal: false, // We'll use Reown's modal
    }),
    // Injected connector (MetaMask, MiniPay, etc.)
    injected({
      target: "metaMask",
    }),
    // Coinbase Wallet connector
    coinbaseWallet({
      appName: metadata.name,
      appLogoUrl: metadata.icons[0],
    }),
  ],
  // Enable SSR support with cookie storage
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
};

// Export chain IDs for easy reference
export const CELO_MAINNET_ID = celo.id;
export const CELO_ALFAJORES_ID = celoAlfajores.id;

// Celo stablecoin addresses
export const STABLECOIN_ADDRESSES = {
  [celo.id]: {
    cUSD: "0x765DE816845861e75A25fCA122bb6898B8B1282a" as `0x${string}`,
    cEUR: "0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73" as `0x${string}`,
    cREAL: "0xe8537a3d056DA446677B9E9d6c5dB704EaAb4787" as `0x${string}`,
  },
  [celoAlfajores.id]: {
    cUSD: "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1" as `0x${string}`,
    cEUR: "0x10c892A6EC43a53E45D0B916B4b7D383B1b78C0F" as `0x${string}`,
    cREAL: "0xE4D517785D091D3c54818832dB6094bcc2744545" as `0x${string}`,
  },
} as const;
