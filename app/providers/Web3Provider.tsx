"use client";

import React, { type ReactNode } from "react";
import { createAppKit } from "@reown/appkit/react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { celo, celoAlfajores } from "@reown/appkit/networks";

// Import config
import { projectId, metadata } from "@/config/wagmi";

// Create QueryClient instance
const queryClient = new QueryClient();

// Configure Celo networks for Reown AppKit
const networks = [celoAlfajores, celo];

// Create Wagmi Adapter
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: true,
});

// Create the AppKit instance
createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  features: {
    analytics: true, // Enable analytics (optional)
    email: false, // Disable email login
    socials: [], // No social logins
    emailShowWallets: true,
  },
  themeMode: "light",
  themeVariables: {
    "--w3m-accent": "#FBCC5C", // Celo yellow
    "--w3m-border-radius-master": "2px",
  },
});

export function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
