import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, AlertTriangle } from "lucide-react";
import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
import { showError } from "@/utils/toast";

type Message = {
  role: "user" | "model";
  content: string;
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
        model: "gemini-pro",
        systemInstruction: `You are a blockchain analysis assistant. Your goal is to determine if the user wants to check if a blockchain address is malicious. If they do, extract the address. Respond ONLY with a JSON object in the format: {"action": "check_malicious_address", "address": "EXTRACTED_ADDRESS"}. If the user's query is not about checking a malicious address, respond ONLY with: {"action": "other", "address": null}. Do not add any other text or markdown formatting to your response.`,
      });
      setChat(model.startChat());
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const checkMaliciousAddress = async (address: string) => {
    if (!tatumApiKey) return;
    try {
      const response = await fetch(
        `https://api.tatum.io/v3/security/address/${address}`,
        {
          headers: {
            "x-api-key": tatumApiKey,
          },
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to check address");
      }
      return await response.json();
    } catch (error) {
      console.error(error);
      if (error instanceof Error) showError(error.message);
      else showError("An unknown error occurred while checking the address.");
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
      const response = result.response;
      const responseText = response.text();
      
      let parsedResponse;
      try {
        const cleanedText = responseText.replace(/```json|```/g, '').trim();
        parsedResponse = JSON.parse(cleanedText);
      } catch (parseError) {
        console.error("Failed to parse JSON from Gemini response:", responseText);
        throw new Error("Received an invalid response from the AI model.");
      }

      let modelResponseContent = "I'm not sure how to help with that. You can ask me to check if a blockchain address is malicious.";

      if (parsedResponse.action === "check_malicious_address" && parsedResponse.address) {
        const tatumResult = await checkMaliciousAddress(parsedResponse.address);
        if (tatumResult) {
          modelResponseContent = tatumResult.status === 'malicious'
            ? `The address ${parsedResponse.address} is identified as malicious. Sources: ${tatumResult.sources.join(", ")}.`
            : `The address ${parsedResponse.address} appears to be safe.`;
        } else {
          modelResponseContent = `Sorry, I couldn't verify the address ${parsedResponse.address}. Please check the address and try again.`;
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
                      For example: "Is 0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae a malicious address?"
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
                    <p className="text-sm leading-relaxed">{msg.content}</p>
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
                className="absolute top-1/2 right-2 -translate-y-1/2"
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