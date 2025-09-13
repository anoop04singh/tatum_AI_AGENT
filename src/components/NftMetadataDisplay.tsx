import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NftMetadata } from "@/lib/types";

interface NftMetadataDisplayProps {
  data: NftMetadata;
}

const ipfsToGateway = (url: string) => {
  if (!url || !url.startsWith("ipfs://")) {
    return url;
  }
  const cid = url.substring(7);
  return `https://ipfs.io/ipfs/${cid}`;
};

export const NftMetadataDisplay = ({ data }: NftMetadataDisplayProps) => {
  const { metadata, tokenId, tokenAddress, chain } = data;

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Metadata for <span className="font-bold text-primary">{metadata?.name || 'Unnamed NFT'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <img
            src={ipfsToGateway(metadata?.image || '/placeholder.svg')}
            alt={metadata?.name || 'NFT Image'}
            className="w-full sm:w-40 h-auto object-cover rounded-lg"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
          <div className="text-sm space-y-2">
            <p className="text-muted-foreground">{metadata?.description}</p>
            <p><strong>Token ID:</strong> {tokenId}</p>
            <p className="break-all"><strong>Contract:</strong> {tokenAddress}</p>
            <Badge variant="outline">{chain.toUpperCase()}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};