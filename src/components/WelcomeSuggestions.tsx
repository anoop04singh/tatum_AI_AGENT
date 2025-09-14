import { Wallet, History, ScanSearch, BotMessageSquare, Sparkles, Coins, UploadCloud, GalleryHorizontal } from "lucide-react";

interface WelcomeSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: <Wallet className="h-6 w-6 mb-2" />,
    title: "Check Wallet Portfolio",
    description: "See the assets in a wallet",
    prompt: "I want to check a wallet's portfolio",
  },
  {
    icon: <GalleryHorizontal className="h-6 w-6 mb-2" />,
    title: "View NFT Collection",
    description: "See all NFTs owned by an address",
    prompt: "Show me the NFTs for an address",
  },
  {
    icon: <History className="h-6 w-6 mb-2" />,
    title: "Get Transaction History",
    description: "for a specific address",
    prompt: "Show me the transaction history for an address",
  },
  {
    icon: <ScanSearch className="h-6 w-6 mb-2" />,
    title: "Fetch NFT Metadata",
    description: "from a contract address",
    prompt: "I want to fetch NFT metadata",
  },
  {
    icon: <BotMessageSquare className="h-6 w-6 mb-2" />,
    title: "Simulate a Transaction",
    description: "to see its outcome",
    prompt: "Simulate a transaction",
  },
  {
    icon: <Coins className="h-6 w-6 mb-2" />,
    title: "Get Exchange Rate",
    description: "for crypto/fiat pairs",
    prompt: "I want to get an exchange rate",
  },
  {
    icon: <UploadCloud className="h-6 w-6 mb-2" />,
    title: "Upload a File to IPFS",
    description: "Store a file on the decentralized web",
    prompt: "I want to upload a file to IPFS",
  },
];

const upcomingFeatures = [
    {
        title: "AI-Powered Virtual Wallet",
        description: "Manage your assets with an intelligent, conversational wallet.",
    },
    {
        title: "LLM Wallet Interactions",
        description: "Chat with your wallet to check balances and review activity.",
    },
    {
        title: "Conversational Transactions",
        description: "Initiate transfers and swaps simply by talking to the agent.",
    },
];

export const WelcomeSuggestions = ({ onSuggestionClick }: WelcomeSuggestionsProps) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8 text-white">
      <h2 className="text-2xl font-bold">Tatum AI Agent</h2>
      <p className="text-gray-300 mt-2 max-w-xl mx-auto">
        Your expert assistant for blockchain data analysis. You can ask for wallet balances, transaction histories, NFT details, or even simulate transactions.
      </p>
      <p className="text-gray-300 mt-2 mb-8 max-w-xl mx-auto">
        Get started by selecting an option below or typing your own query.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-4xl">
        {suggestions.map((s) => (
          <button
            key={s.title}
            onClick={() => onSuggestionClick(s.prompt)}
            className="p-4 border border-white/20 rounded-lg text-left hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-4">
              {s.icon}
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-gray-300">{s.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-12 w-full max-w-2xl">
        <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            Upcoming Features
        </h3>
        <p className="text-gray-300 mt-2 text-sm">
          We're constantly working to expand the agent's capabilities. Here's what's next:
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {upcomingFeatures.map((feature) => (
                <div key={feature.title} className="p-4 border border-white/20 rounded-lg bg-white/10">
                    <p className="font-semibold text-sm">{feature.title}</p>
                    <p className="text-xs text-gray-300 mt-1">{feature.description}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};