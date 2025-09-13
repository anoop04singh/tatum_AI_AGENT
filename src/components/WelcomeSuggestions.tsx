import { Wallet, History, ScanSearch, BotMessageSquare } from "lucide-react";

interface WelcomeSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: <Wallet className="h-6 w-6 mb-2" />,
    title: "Check Wallet Portfolio",
    description: "for 0x78E8... on ethereum",
    prompt: "Show me the native balance for 0x78E851C35326c9296485E9720D85CB3Bd153b428 on ethereum",
  },
  {
    icon: <History className="h-6 w-6 mb-2" />,
    title: "Get Transaction History",
    description: "for a specific address",
    prompt: "Get the transaction history for 0x78E851C35326c9296485E9720D85CB3Bd153b428 on ethereum",
  },
  {
    icon: <ScanSearch className="h-6 w-6 mb-2" />,
    title: "Fetch NFT Metadata",
    description: "from a contract address",
    prompt: "Get NFT metadata for token 1 from 0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D on ethereum",
  },
  {
    icon: <BotMessageSquare className="h-6 w-6 mb-2" />,
    title: "Simulate a Transaction",
    description: "to see its outcome",
    prompt: "Simulate sending 0.05 ETH from 0x78E8... to 0xd8dA... on ethereum",
  },
];

export const WelcomeSuggestions = ({ onSuggestionClick }: WelcomeSuggestionsProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <h2 className="text-2xl font-bold text-foreground">Tatum AI Agent</h2>
      <p className="text-muted-foreground mt-2 mb-8">Ask me anything about blockchain data</p>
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