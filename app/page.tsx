import { ConnectButton } from "@/components/ConnectButton";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4">LocalOracle</h1>
          <p className="text-xl text-gray-600">
            Decentralized Oracle Network on Celo
          </p>
        </header>

        <section className="mb-12">
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <div className="p-6 border border-gray-200 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">Submit Reports</h3>
            <p className="text-gray-600">
              Share real-world information and earn rewards in Celo stablecoins
            </p>
          </div>

          <div className="p-6 border border-gray-200 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">Build Reputation</h3>
            <p className="text-gray-600">
              Accurate reports increase your credibility and unlock higher rewards
            </p>
          </div>

          <div className="p-6 border border-gray-200 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">Earn Stablecoins</h3>
            <p className="text-gray-600">
              Get paid in cUSD, cEUR, or cREAL for verified information
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
