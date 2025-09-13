import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, AlertTriangle } from "lucide-react";
import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
import { showError } from "@/utils/toast";
import { PortfolioDisplay } from "@/components/PortfolioDisplay";
import { TransactionHistoryDisplay } from "@/components/TransactionHistoryDisplay";
import { ExchangeRateDisplay } from "@/components/ExchangeRateDisplay";
import { NftDisplay } from "@/components/NftDisplay";
import { NftMetadataDisplay } from "@/components/NftMetadataDisplay";
import { systemInstruction } from "@/lib/data";
import { Message } from "@/lib/types";

const tatumApiKey = import.meta.env.VITE_TATUM_API_KEY;
const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [apiKeysMissing, setApiKeysMissing] = useState(false);
  const [chat, setChat] = useState<ChatSession | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tatumApiKey || !geminiApiKey) {
      setApiKeysMissing(true);
      showError("API keys are missing. Please set them in your .env file.");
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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const callTatumApi = async (endpoint: string, version: 'v3' | 'v4' = 'v3') => {
    if (!tatumApiKey) return null;
    try {
      const response = await fetch(`https://api.tatum.io/${version}/${endpoint}`, {
        headers: { "x-api-key": tatumApiKey },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `API request failed to ${endpoint}`);
      }
      return await response.json();
    } catch (error) {
      console.error(error);
      showError(error instanceof Error ? error.message : "An unknown API error occurred.");
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!prompt.trim() || !chat) return;

    setIsLoading(true);
    const userMessage: Message = { role: "user", content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    const currentPrompt = prompt;
    setPrompt("");

    try {
      const result = await chat.sendMessage(currentPrompt);
      const responseText = result.response.text().trim();
      
      let modelResponseContent: string | React.ReactNode;

      try {
        const cleanedResponseText = responseText.replace(/```json|```/g, "").trim();
        const parsedResponse = JSON.parse(cleanedResponseText);
        
        if (parsedResponse.action && parsedResponse.parameters) {
            const { action, parameters } = parsedResponse;

            modelResponseContent = "I'm not sure how to help with that. You can ask me about wallet portfolios, transaction history, or exchange rates.";

            switch (action) {
              case "get_wallet_portfolio": {
                const { address, chain, tokenTypes } = parameters;
                if (!chain) {
                  modelResponseContent = "Please specify a blockchain to check for the portfolio (e.g., ethereum-mainnet, solana-mainnet).";
                } else {
                  let endpoint = `data/wallet/portfolio?chain=${chain}&addresses=${address}`;
                  if (tokenTypes) {
                    endpoint += `&tokenTypes=${tokenTypes}`;
                  }
                  const tatumResult = await callTatumApi(endpoint, 'v4');
                  modelResponseContent = tatumResult
                    ? <PortfolioDisplay address={address} portfolio={tatumResult} />
                    : `Sorry, I couldn't fetch the portfolio for ${address} on ${chain}.`;
                }
                break;
              }
              case "get_transaction_history": {
                const { address, chain, transactionTypes } = parameters;
                if (!chain) {
                  modelResponseContent = "Please specify a blockchain to check for transactions (e.g., Ethereum, Solana).";
                } else {
                  let endpoint = `data/transaction/history?chain=${chain}&addresses=${address}&sort=DESC&pageSize=5`;
                  if (transactionTypes) {
                    endpoint += `&transactionTypes=${transactionTypes}`;
                  }
                  const tatumResult = await callTatumApi(endpoint, 'v4');
                  modelResponseContent = tatumResult?.result
                    ? <TransactionHistoryDisplay address={address} transactions={tatumResult.result} chain={chain} />
                    : `Sorry, I couldn't fetch transactions for ${address} on ${chain}.`;
                }
                break;
              }
              case "get_exchange_rate": {
                const { symbol, basePair } = parameters;
                const tatumResult = await callTatumApi(`data/rate/symbol?symbol=${symbol}&basePair=${basePair}`, 'v4');
                modelResponseContent = tatumResult?.value
                  ? <ExchangeRateDisplay symbol={symbol} basePair={basePair} rate={tatumResult.value} />
                  : `Sorry, I couldn't get the exchange rate for ${symbol}/${basePair}.`;
                break;
              }
              case "get_wallet_nfts": {
                const { address, chain } = parameters;
                if (!chain) {
                  modelResponseContent = "Please specify a blockchain to check for NFTs (e.g., Ethereum, Polygon).";
                } else {
                  const tatumResult = await callTatumApi(`data/balances?chain=${chain}&addresses=${address}&tokenTypes=nft,multitoken`, 'v4');
                  modelResponseContent = tatumResult
                    ? <NftDisplay address={address} nfts={tatumResult} chain={chain} />
                    : `Sorry, I couldn't fetch NFTs for ${address} on ${chain}.`;
                }
                break;
              }
              case "get_nft_metadata": {
                const { chain, tokenAddress, tokenId } = parameters;
                const tatumResult = await callTatumApi(`data/nfts/${chain}/${tokenAddress}/tokens/${tokenId}`, 'v4');
                modelResponseContent = tatumResult
                  ? <NftMetadataDisplay data={tatumResult} chain={chain} />
                  : `Sorry, I couldn't fetch metadata for that NFT.`;
                break;
              }
              case "check_malicious_address": {
                const { address } = parameters;
                const tatumResult = await callTatumApi(`security/address/${address}`);
                if (tatumResult) {
                  if (tatumResult.status === 'malicious') {
                    modelResponseContent = `Warning: The address ${address} is identified as malicious. It is associated with: ${tatumResult.sources.join(", ")}.`;
                  } else {
                    modelResponseContent = `The address ${address} appears to be safe according to our checks.`;
                  }
                } else {
                  modelResponseContent = `Sorry, I couldn't verify the address ${address}.`;
                }
                break;
              }
            }
        } else {
            modelResponseContent = responseText;
        }
      } catch (e) {
        modelResponseContent = responseText;
      }

      setMessages((prev) => [...prev, { role: "model", content: modelResponseContent }]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to get response from AI model.";
      showError(errorMessage);
      setMessages((prev) => [...prev, { role: "model", content: `Sorry, something went wrong: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-secondary">
      <Header />
      <main className="flex-1 flex flex-col items-center p-4 overflow-hidden">
        <div className="w-full max-w-3xl flex-1 flex flex-col bg-background rounded-lg shadow-sm">
          <div className="flex-1 p-4 overflow-y-auto space-y-6">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center h-full">
                 {apiKeysMissing ? (
                  <div className="text-center text-destructive">
                    <AlertTriangle className="mx-auto h-12 w-12" />
                    <h2 className="mt-4 text-2xl font-bold">Configuration Error</h2>
                    <p className="mt-2">Your API keys are not configured. Please create a `.env` file and add your Tatum and Gemini API keys.</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-foreground">Ask me anything about blockchain data</h2>
                    <p className="text-muted-foreground mt-2">For example: "What's the price of Bitcoin in USD?"</p>
                  </>
                )}
              </div>
            ) : (
              messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-xl p-3 rounded-lg ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    {typeof msg.content === 'string' ? <p className="text-sm leading-relaxed">{msg.content}</p> : msg.content}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-4 border-t">
            <div className="relative">
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSubmit()}
                placeholder={apiKeysMissing ? "API Keys not configured" : "Ask about a blockchain address..."}
                className="pr-12 h-12 text-base"
                disabled={isLoading || apiKeysMissing || !chat}
              />
              <Button size="icon" className="absolute top-1/2 right-2 -translate-y-1/2" onClick={handleSubmit} disabled={isLoading || !prompt.trim() || apiKeysMissing || !chat}>
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;