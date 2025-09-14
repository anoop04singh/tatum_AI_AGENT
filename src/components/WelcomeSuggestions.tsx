import { Wallet, History, ScanSearch, BotMessageSquare } from "lucide-react";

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
];

export const WelcomeSuggestions = ({ onSuggestionClick }: WelcomeSuggestionsProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center py-8">
      <h2 className="text-2xl font-bold text-foreground">Tatum AI Agent</h2>
      <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
        Your expert assistant for blockchain data analysis. You can ask for wallet balances, transaction histories, NFT details, or even simulate transactions.
      </p>
      <p className="text-muted-foreground mt-2 mb-8 max-w-xl mx-auto">
        Get started by selecting an option below or typing your own query.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
        {suggestions.map((s) => (
          <button
            key={s.title}
            onClick={() => onSuggestionClick(s.prompt)}
            className="p-4 border rounded-lg text-left hover:bg-accent transition-colors"
          >
            <div className="flex items-center gap-4">
              {s.icon}
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};