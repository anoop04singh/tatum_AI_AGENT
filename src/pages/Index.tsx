import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, AlertTriangle } from "lucide-react";
import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
import { showError } from "@/utils/toast";
import { PortfolioDisplay } from "@/components/PortfolioDisplay";

type Message = {
  role: "user" | "model";
  content: string | React.ReactNode;
};

// Read API keys from environment variables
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
        model: "gemini-2.5-flash",
        systemInstruction: `You are a blockchain analysis assistant. Your goal is to understand user requests about blockchain addresses.
        1. If the user wants to check if an address is malicious, respond ONLY with a JSON object: {"action": "check_malicious_address", "address": "EXTRACTED_ADDRESS"}.
        2. If the user wants to see the portfolio or balance of an address, respond ONLY with a JSON object: {"action": "get_wallet_portfolio", "address": "EXTRACTED_ADDRESS"}.
        3. For any other query, respond ONLY with: {"action": "other", "address": null}.
        Do not add any other text or markdown formatting to your response.`,
      });
      setChat(model.startChat());
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const callTatumApi = async (endpoint: string) => {
    if (!tatumApiKey) return null;
    try {
      const response = await fetch(`https://api.tatum.io/v3/${endpoint}`, {
        headers: { "x-api-key": tatumApiKey },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `API request failed to ${endpoint}`);
      }
      return await response.json();
    } catch (error) {
      console.error(error);
      if (error instanceof Error) showError(error.message);
      else showError("An unknown error occurred during the API call.");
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
      const responseText = result.response.text().replace(/```json|```/g, "").trim();
      const parsedResponse = JSON.parse(responseText);

      let modelResponseContent: string | React.ReactNode = "I'm not sure how to help with that. You can ask me to check an address or get its portfolio.";

      if (parsedResponse.action === "check_malicious_address" && parsedResponse.address) {
        const tatumResult = await callTatumApi(`security/address/${parsedResponse.address}`);
        if (tatumResult) {
          modelResponseContent = tatumResult.status === 'malicious'
            ? `The address ${parsedResponse.address} is identified as malicious. Sources: ${tatumResult.sources.join(", ")}.`
            : `The address ${parsedResponse.address} appears to be safe.`;
        } else {
          modelResponseContent = `Sorry, I couldn't verify the address ${parsedResponse.address}.`;
        }
      } else if (parsedResponse.action === "get_wallet_portfolio" && parsedResponse.address) {
        const tatumResult = await callTatumApi(`portfolio/address/${parsedResponse.address}`);
        if (tatumResult && tatumResult.assets) {
          modelResponseContent = <PortfolioDisplay address={parsedResponse.address} portfolio={tatumResult.assets} />;
        } else {
          modelResponseContent = `Sorry, I couldn't fetch the portfolio for ${parsedResponse.address}.`;
        }
      }

      setMessages((prev) => [...prev, { role: "model", content: modelResponseContent }]);
    } catch (error) {
      console.error(error);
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
                    <p className="mt-2">
                      Your API keys are not configured. Please create a `.env` file and add your Tatum and Gemini API keys.
                    </p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-foreground">
                      Ask me anything about blockchain data
                    </h2>
                    <p className="text-muted-foreground mt-2">
                      For example: "What's in the wallet 0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae?"
                    </p>
                  </>
                )}
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xl p-3 rounded-lg ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
                  >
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
              <Button
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-12"
                onClick={handleSubmit}
                disabled={isLoading || !prompt.trim() || apiKeysMissing || !chat}
              >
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