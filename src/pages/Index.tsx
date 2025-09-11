import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { ApiKeyDialog } from "@/components/ApiKeyDialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { showError, showSuccess } from "@/utils/toast";

type Message = {
  role: "user" | "model";
  content: string;
};

const Index = () => {
  const [tatumApiKey, setTatumApiKey] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState<string | null>(null);
  const [isApiDialogOpen, setIsApiDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tatumKey = localStorage.getItem("tatumApiKey");
    const geminiKey = localStorage.getItem("geminiApiKey");
    if (!tatumKey || !geminiKey) {
      setIsApiDialogOpen(true);
    } else {
      setTatumApiKey(tatumKey);
      setGeminiApiKey(geminiKey);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSaveApiKeys = (tatumKey: string, geminiKey: string) => {
    localStorage.setItem("tatumApiKey", tatumKey);
    localStorage.setItem("geminiApiKey", geminiKey);
    setTatumApiKey(tatumKey);
    setGeminiApiKey(geminiKey);
    setIsApiDialogOpen(false);
    showSuccess("API keys saved successfully!");
  };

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
    if (!prompt.trim() || !geminiApiKey) return;

    setIsLoading(true);
    const userMessage: Message = { role: "user", content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");

    try {
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      const instruction = `You are a blockchain analysis assistant. Your goal is to determine if the user wants to check if a blockchain address is malicious. If they do, extract the address. Respond with a JSON object in the format: {"action": "check_malicious_address", "address": "EXTRACTED_ADDRESS"}. If the user's query is not about checking a malicious address, respond with: {"action": "other", "address": null}. User query: "${prompt}"`;

      const result = await model.generateContent(instruction);
      const responseText = result.response.text().replace(/```json|```/g, '').trim();
      const parsedResponse = JSON.parse(responseText);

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
      showError("Failed to get response from AI model.");
      setMessages((prev) => [...prev, { role: "model", content: "Sorry, something went wrong on my end." }]);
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
                <h2 className="text-2xl font-bold text-foreground">
                  Ask me anything about blockchain data
                </h2>
                <p className="text-muted-foreground mt-2">
                  For example: "Is 0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae a malicious address?"
                </p>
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
                placeholder="Ask about a blockchain address..."
                className="pr-12 h-12 text-base"
                disabled={isLoading || isApiDialogOpen}
              />
              <Button
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-1/2"
                onClick={handleSubmit}
                disabled={isLoading || !prompt.trim() || isApiDialogOpen}
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </main>
      <ApiKeyDialog open={isApiDialogOpen} onSave={handleSaveApiKeys} />
    </div>
  );
};

export default Index;