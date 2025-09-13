import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Nft } from "@/lib/types";

interface NftDisplayProps {
  address: string;
  nfts: Nft[];
  chain: string;
}

const ipfsToGateway = (url: string) => {
  if (!url || !url.startsWith("ipfs://")) {
    return url;
  }
  const cid = url.substring(7);
  return `https://ipfs.io/ipfs/${cid}`;
};

export const NftDisplay = ({ address, nfts, chain }: NftDisplayProps) => {
  if (!nfts || nfts.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No NFTs found for this address on the {chain} network.
      </div>
    );
  }

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          NFTs for <span className="font-bold text-primary truncate w-40 inline-block align-middle">{address}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {nfts.map((nft) => (
            <div key={`${nft.tokenAddress}-${nft.tokenId}`} className="bg-background rounded-lg overflow-hidden group">
              <img
                src={ipfsToGateway(nft.metadata?.image || '/placeholder.svg')}
                alt={nft.metadata?.name || 'NFT Image'}
                className="w-full h-32 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder.svg';
                }}
              />
              <div className="p-2 text-xs">
                <p className="font-semibold truncate">{nft.metadata?.name || 'Unnamed NFT'}</p>
                <p className="text-muted-foreground">ID: {nft.tokenId}</p>
                <Badge variant="outline" className="mt-1">{chain.toUpperCase()}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};