import { Terminal } from "lucide-react";

export const Header = () => {
  return (
    <header className="px-6 py-4 flex items-center justify-between bg-black/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <Terminal className="h-6 w-6 text-white" />
        <h1 className="text-xl font-semibold tracking-tight text-white">
          Tatum AI Agent
        </h1>
      </div>
      <div className="flex items-center gap-6 text-sm text-white">
        <a href="#" className="hover:underline">Readme</a>
        <a href="#" className="hover:underline">Guide</a>
      </div>
    </header>
  );
};