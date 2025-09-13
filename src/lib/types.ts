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

export interface Nft {
  address: string;
  balance: string;
  chain: string;
  metadata?: {
    name?: string;
    image?: string;
  };
  metadataURI: string;
  tokenAddress: string;
  tokenId: string;
  type: "nft" | "multitoken";
}

export interface NftMetadata {
  metadata: {
    name?: string;
    description?: string;
    image?: string;
    external_url?: string;
    attributes?: Array<{
      trait_type: string;
      value: string;
    }>;
  };
  tokenId: string;
  tokenAddress: string;
}