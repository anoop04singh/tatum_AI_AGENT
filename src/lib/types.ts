export interface PortfolioItem {
  asset?: string;
  tokenAddress?: string;
  balance: string;
  type: 'native' | 'fungible';
  decimals?: number;
  chain: string;
}

export interface Transaction {
  chain: string;
  blockNumber: number;
  hash: string;
  transactionType: 'incoming' | 'outgoing' | 'zero-transfer';
  amount: string;
  timestamp: number;
  address: string;
  counterAddress?: string;
}

export type Message = {
  role: "user" | "model";
  content: string | React.ReactNode;
};

export interface NftMetadata {
  chain: string;
  tokenId: string;
  tokenAddress: string;
  metadataURI: string;
  metadata?: {
    name: string;
    description: string;
    image: string;
    [metadataKey: string]: unknown;
  };
}