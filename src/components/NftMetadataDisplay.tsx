import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NftMetadata } from "@/lib/types";

interface NftMetadataDisplayProps {
  data: NftMetadata;
  chain: string;
}

const ipfsToGateway = (url: string) => {
  if (!url || !url.startsWith("ipfs://")) {
    return url;
  }
  const cid = url.substring(7);
  return `https://ipfs.io/ipfs/${cid}`;
};

export const NftMetadataDisplay = ({ data, chain }: NftMetadataDisplayProps) => {
  const { metadata, tokenId, tokenAddress } = data;

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Metadata for <span className="font-bold text-primary">{metadata.name || 'Unnamed NFT'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <img
            src={ipfsToGateway(metadata.image || '/placeholder.svg')}
            alt={metadata.name || 'NFT Image'}
            className="w-full sm:w-40 h-auto object-cover rounded-lg"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
          <div className="text-sm space-y-2">
            <p className="text-muted-foreground">{metadata.description}</p>
            <p><strong>Token ID:</strong> {tokenId}</p>
            <p className="break-all"><strong>Contract:</strong> {tokenAddress}</p>
            <Badge variant="outline">{chain.toUpperCase()}</Badge>
          </div>
        </div>
        {metadata.attributes && metadata.attributes.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Attributes</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {metadata.attributes.map((attr, index) => (
                <div key={index} className="bg-background p-2 rounded-md text-center">
                  <p className="text-xs text-muted-foreground">{attr.trait_type}</p>
                  <p className="text-sm font-medium">{attr.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};