"use client";

import { useAccount, useDisconnect, useBalance } from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import { formatEther } from "viem";

export function ConnectButton() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useAppKit();

  // Get CELO balance
  const { data: balance } = useBalance({
    address: address,
  });

  const handleConnect = () => {
    open();
  };

  const handleDisconnect = () => {
    disconnect();
  };

  if (isConnected && address) {
    return (
      <div className="flex flex-col gap-2 p-4 border border-gray-300 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Connected to</p>
            <p className="font-semibold">{chain?.name || "Unknown Network"}</p>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Disconnect
          </button>
        </div>

        <div className="pt-2 border-t border-gray-200">
          <p className="text-sm text-gray-600">Wallet Address</p>
          <p className="font-mono text-sm">
            {address.slice(0, 6)}...{address.slice(-4)}
          </p>
        </div>

        {balance && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-sm text-gray-600">Balance</p>
            <p className="font-semibold">
              {parseFloat(formatEther(balance.value)).toFixed(4)} {balance.symbol}
            </p>
          </div>
        )}

        <button
          onClick={handleConnect}
          className="mt-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm"
        >
          Change Wallet
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      className="px-6 py-3 bg-[#FBCC5C] text-black font-semibold rounded-lg hover:bg-[#f5c043] transition-colors shadow-md"
    >
      Connect Wallet
    </button>
  );
}
