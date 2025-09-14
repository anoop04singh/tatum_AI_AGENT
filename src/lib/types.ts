export interface PortfolioItem {
  address: string;
  asset?: string;
  decimals?: number;
  balance: string;
  type: 'native' | 'fungible' | 'nft' | 'multitoken';
  tokenAddress?: string;
  tokenId?: string;
  chain: string;
  metadata?: {
    name: string;
    description: string;
    image: string;
    [metadataKey: string]: unknown;
  };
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
  suggestions?: string[];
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

export interface SimulationResponse {
  status: 'success' | 'error';
  transactionDetails: {
    from: string;
    to: string;
    tokenContractAddress: string;
    data: string;
    gasLimit: number;
    gasPrice: number;
  };
  balanceChanges: Record<string, { from: number; to: number }>;
  tokenTransfers: Record<string, any>;
}

export interface ExchangeRate {
  id: string;
  value: string;
  basePair: string;
  timestamp: number;
  source: string;
}