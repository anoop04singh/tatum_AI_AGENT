import { Terminal } from "lucide-react";

export const Header = () => {
  return (
    <header className="p-4 flex items-center border-b">
      <div className="flex items-center gap-2">
        <Terminal className="h-6 w-6" />
        <h1 className="text-xl font-semibold tracking-tight">
          Tatum AI Agent
        </h1>
      </div>
    </header>
  );
};