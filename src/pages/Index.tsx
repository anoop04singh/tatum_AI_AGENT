import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, AlertTriangle, Loader2 } from "lucide-react";
import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
import { showError } from "@/utils/toast";
import { PortfolioDisplay } from "@/components/PortfolioDisplay";
import { TransactionHistoryDisplay } from "@/components/TransactionHistoryDisplay";
import { NftMetadataDisplay } from "@/components/NftMetadataDisplay";
import { NftPortfolioDisplay } from "@/components/NftPortfolioDisplay";
import { TransactionSimulationDisplay } from "@/components/TransactionSimulationDisplay";
import { SuggestionChips } from "@/components/SuggestionChips";
import { WelcomeSuggestions } from "@/components/WelcomeSuggestions";
import { ExchangeRateDisplay } from "@/components/ExchangeRateDisplay";
import { IpfsUploader } from "@/components/IpfsUploader";
import { getTatumSdk } from "@/lib/tatum";
import { systemInstruction } from "@/lib/data";
import { Message, PortfolioItem } from "@/lib/types";
import { TransactionSimulator } from "@tatumio/transaction-simulator";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
const tatumApiKey = import.meta.env.VITE_TATUM_API_KEY;

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [apiKeysMissing, setApiKeysMissing] = useState(false);
  const [chat, setChat] = useState<ChatSession | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!geminiApiKey || !tatumApiKey) {
      setApiKeysMissing(true);
      const missingKeys = [];
      if (!geminiApiKey) missingKeys.push("Gemini");
      if (!tatumApiKey) missingKeys.push("Tatum");
      showError(`${missingKeys.join(" and ")} API key(s) are missing. Please set them in your .env file.`);
    } else {
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        systemInstruction,
      });
      setChat(model.startChat());
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const executeAICall = async (promptToAI: string) => {
    if (!chat) return;
    setIsLoading(true);

    try {
      const result = await chat.sendMessage(promptToAI);
      const responseText = result.response.text().trim();
      
      let modelResponseContent: string | React.ReactNode;
      const cleanedResponseText = responseText.replace(/```json|```/g, "").trim();
      let parsedResponse;

      try {
        parsedResponse = JSON.parse(cleanedResponseText);
      } catch (error) {
        parsedResponse = null;
      }

      if (parsedResponse && parsedResponse.action && parsedResponse.parameters) {
        try {
          const { action, parameters } = parsedResponse;
          
          modelResponseContent = `I'm not sure how to help with that. You can ask me about wallet portfolios, transaction history, or NFT metadata.`;

          switch (action) {
            case "get_wallet_portfolio":
            case "get_fungible_balance": {
              const { address, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tokenTypes = {
                "get_wallet_portfolio": ['native'],
                "get_fungible_balance": ['fungible'],
              }[action] as ('native' | 'fungible')[];
              
              const tatum = await getTatumSdk(chain);
              const balanceResponse = await tatum.address.getBalance({ addresses: [address], tokenTypes });
              if (balanceResponse.error) throw new Error(balanceResponse.error.message);
              const portfolio: PortfolioItem[] = balanceResponse.data.map(b => ({ ...b, chain }));
              modelResponseContent = <PortfolioDisplay address={address} portfolio={portfolio} />;
              break;
            }
            case "get_nft_balance": {
              const { address, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tatum = await getTatumSdk(chain);
              const nftBalanceResponse = await tatum.nft.getBalance({ addresses: [address] });
              if (nftBalanceResponse.error) throw new Error(nftBalanceResponse.error.message);

              const portfolio: PortfolioItem[] = [];
              if (nftBalanceResponse.data) {
                for (const addressData of nftBalanceResponse.data) {
                  for (const asset of addressData.assets) {
                    for (const nft of asset.balance) {
                      portfolio.push({
                        address: addressData.address,
                        tokenAddress: asset.tokenAddress,
                        tokenId: nft.tokenId,
                        balance: nft.balance,
                        type: 'nft',
                        chain: chain,
                        metadata: nft.metadata ? {
                          name: nft.metadata.name,
                          description: nft.metadata.description,
                          image: nft.metadata.image,
                        } : undefined,
                      });
                    }
                  }
                }
              }
              modelResponseContent = <NftPortfolioDisplay address={address} nfts={portfolio} />;
              break;
            }
            case "get_transaction_history": {
              const { address, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tatum = await getTatumSdk(chain);
              const response = await tatum.address.getTransactions({ address, pageSize: 5 });
              if (response.error) throw new Error(response.error.message);
              modelResponseContent = <TransactionHistoryDisplay address={address} transactions={response.data} chain={chain} />;
              break;
            }
            case "get_nft_metadata": {
              const { tokenAddress, tokenId, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tatum = await getTatumSdk(chain);
              const response = await tatum.nft.getNftMetadata({ tokenAddress, tokenId });
              if (response.error) throw new Error(response.error.message);
              modelResponseContent = response.data 
                ? <NftMetadataDisplay data={response.data} />
                : `Sorry, I couldn't fetch metadata for that NFT.`;
              break;
            }
            case "simulate_native_transfer": {
              const { from, to, value, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tatum = await getTatumSdk(chain, [TransactionSimulator]);
              const [integer, fraction = ''] = value.split('.');
              const paddedFraction = fraction.padEnd(18, '0').slice(0, 18);
              const valueInWei = BigInt(integer + paddedFraction).toString();
              
              const response = await tatum.extension(TransactionSimulator).simulateTransfer({ from, to, value: valueInWei });
              modelResponseContent = <TransactionSimulationDisplay data={response} />;
              break;
            }
            case "simulate_erc20_transfer": {
              const { from, to, tokenContractAddress, value, chain } = parameters;
              if (!chain) {
                const modelMessage: Message = {
                  role: "model",
                  content: "Please select a blockchain to continue.",
                  suggestions: ['Ethereum', 'Polygon', 'Bitcoin', 'Solana']
                };
                setMessages(prev => [...prev, modelMessage]);
                setPendingPrompt(promptToAI);
                setIsLoading(false);
                return;
              }
              const tatum = await getTatumSdk(chain, [TransactionSimulator]);
              const response = await tatum.extension(TransactionSimulator).erc20.simulateTransfer({ from, to, tokenContractAddress, value });
              modelResponseContent = <TransactionSimulationDisplay data={response} />;
              break;
            }
            case "get_exchange_rate": {
              const { baseCurrency, quoteCurrency } = parameters;
              const tatum = await getTatumSdk('ethereum');
              const response = await tatum.rates.getCurrentRate(baseCurrency, quoteCurrency);
              if (response.error) throw new Error(response.error.message);
              modelResponseContent = response.data
                ? <ExchangeRateDisplay data={response.data} />
                : `Sorry, I couldn't fetch the exchange rate for ${baseCurrency}/${quoteCurrency}.`;
              break;
            }
            case "upload_file_to_ipfs": {
              modelResponseContent = <IpfsUploader />;
              break;
            }
          }
          setMessages((prev) => [...prev, { role: "model", content: modelResponseContent }]);
        } catch (toolError) {
          console.error("Error processing AI action:", toolError);
          const errorMessage = toolError instanceof Error ? toolError.message : "An unknown error occurred.";
          const userFriendlyMessage = errorMessage.includes("Unsupported or unrecognized chain")
            ? `Sorry, I don't recognize the blockchain "${(errorMessage.split('"')[1] || 'that')}". Please try a different one.`
            : `Sorry, I couldn't complete that request. The tool failed with an error: ${errorMessage}`;
          setMessages((prev) => [...prev, { role: "model", content: userFriendlyMessage }]);
        }
      } else {
        setMessages((prev) => [...prev, { role: "model", content: responseText }]);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to get response from AI model.";
      showError(errorMessage);
      setMessages((prev) => [...prev, { role: "model", content: `Sorry, something went wrong: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const currentPrompt = prompt;
    setMessages((prev) => [...prev, { role: "user", content: currentPrompt }]);
    setPrompt("");
    await executeAICall(currentPrompt);
  };

  const handleSuggestionClick = async (suggestion: string) => {
    if (!pendingPrompt) return;
    setMessages(prev => [...prev, { role: 'user', content: suggestion }]);
    const newPrompt = `${pendingPrompt} on ${suggestion}`;
    setPendingPrompt(null);
    await executeAICall(newPrompt);
  };

  const handleWelcomeSuggestionClick = async (suggestion: string) => {
    setMessages((prev) => [...prev, { role: "user", content: suggestion }]);
    await executeAICall(suggestion);
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 flex flex-col items-center p-4 overflow-hidden">
        <div className="w-full max-w-5xl flex-1 flex flex-col bg-black/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-2xl shadow-black/50 min-h-0 overflow-hidden">
          <div className={`flex-1 p-6 overflow-y-auto space-y-8 flex flex-col justify-start text-white`}>
            {apiKeysMissing ? (
              <div className="text-center text-destructive">
                <AlertTriangle className="mx-auto h-12 w-12" />
                <h2 className="mt-4 text-2xl font-bold">Configuration Error</h2>
                <p className="mt-2">Your Gemini and/or Tatum API key is not configured. Please create a `.env` file and add your API keys.</p>
              </div>
            ) : (
              <>
                <WelcomeSuggestions onSuggestionClick={handleWelcomeSuggestionClick} />
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-2xl rounded-lg px-4 py-3 shadow-sm ${
                        msg.role === "user"
                          ? "bg-blue-500 text-white"
                          : "bg-white/20"
                      } ${msg.role === 'model' && typeof msg.content === 'string' ? 'prose prose-sm prose-invert max-w-none' : ''}`}
                    >
                      {typeof msg.content === "string" ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-5 space-y-1" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal pl-5 space-y-1" {...props} />,
                            li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white/20 rounded-lg px-4 py-3 shadow-sm flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <p className="text-sm">Thinking...</p>
                    </div>
                  </div>
                )}
                {lastMessage?.role === 'model' && lastMessage.suggestions && !isLoading && (
                  <div className="flex justify-start">
                    <SuggestionChips
                      suggestions={lastMessage.suggestions}
                      onSuggestionClick={handleSuggestionClick}
                    />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
          <div className="p-4 border-t border-white/30 bg-transparent">
            <form onSubmit={handleSubmit} className="relative">
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={apiKeysMissing ? "API Keys not configured" : "Ask about wallets, transactions, NFTs, and more..."}
                className="pr-12 h-12 text-base bg-transparent text-white placeholder:text-gray-300 border-white/30 focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-white"
                disabled={isLoading || apiKeysMissing || !chat}
              />
              <Button type="submit" size="icon" className="absolute top-1/2 right-2 -translate-y-1/2 bg-white/20 hover:bg-white/30" disabled={isLoading || !prompt.trim() || apiKeysMissing || !chat}>
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;