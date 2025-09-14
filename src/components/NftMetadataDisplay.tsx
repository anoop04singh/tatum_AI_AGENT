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
    <div className="w-[500px] space-y-4">
      <div>
        <h3 className="text-base font-semibold">
          NFT Metadata
        </h3>
        <p className="text-sm text-blue-400 font-medium">{metadata?.name || 'Unnamed NFT'}</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 p-3 bg-black/20 rounded-lg">
        <img
          src={ipfsToGateway(metadata?.image || '/placeholder.svg')}
          alt={metadata?.name || 'NFT Image'}
          className="w-full sm:w-40 h-auto object-cover rounded-lg"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder.svg';
          }}
        />
        <div className="text-sm space-y-2">
          <p className="text-gray-300">{metadata?.description}</p>
          <p><strong>Token ID:</strong> {tokenId}</p>
          <p className="break-all"><strong>Contract:</strong> {tokenAddress}</p>
          <Badge variant="outline" className="border-white/30 text-white">{chain.toUpperCase()}</Badge>
        </div>
      </div>
    </div>
  );
};