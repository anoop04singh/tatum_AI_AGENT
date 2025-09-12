export interface PortfolioItem {
  symbol: string;
  balance: string;
  usdValue: string;
  chain: string;
}

export interface Transaction {
  hash: string;
  to: string;
  from: string;
  value: string;
  chain: string;
}

export type Message = {
  role: "user" | "model";
  content: string | React.ReactNode;
};