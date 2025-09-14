import { PortfolioItem } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";

interface NftPortfolioDisplayProps {
  address: string;
  nfts: PortfolioItem[];
}

const ipfsToGateway = (url: string) => {
  if (!url || !url.startsWith("ipfs://")) {
    return url;
  }
  const cid = url.substring(7);
  return `https://ipfs.io/ipfs/${cid}`;
};

export const NftPortfolioDisplay = ({ address, nfts }: NftPortfolioDisplayProps) => {
  if (!nfts || nfts.length === 0) {
    return (
      <div className="p-4 text-center">
        No NFTs found for this address.
      </div>
    );
  }

  return (
    <div className="w-[450px] space-y-4">
      <div>
        <h3 className="text-base font-semibold">
          NFT Portfolio
        </h3>
        <p className="text-sm text-gray-300 truncate" title={address}>{address}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {nfts.map((nft) => (
          <Dialog key={`${nft.tokenAddress}-${nft.tokenId}`}>
            <DialogTrigger asChild>
              <div className="bg-black/20 rounded-lg overflow-hidden group transition-all hover:shadow-md cursor-pointer">
                <img
                  src={ipfsToGateway(nft.metadata?.image || '/placeholder.svg')}
                  alt={nft.metadata?.name || 'NFT Image'}
                  className="w-full h-32 object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                />
                <div className="p-2 text-xs">
                  <p className="font-semibold truncate" title={nft.metadata?.name}>{nft.metadata?.name || 'Unnamed NFT'}</p>
                  <p className="text-gray-300">ID: {nft.tokenId}</p>
                  <p className="text-gray-400 truncate" title={nft.tokenAddress}>
                    {nft.tokenAddress}
                  </p>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="bg-black/50 backdrop-blur-lg border-white/30 text-white">
              <DialogHeader>
                <DialogTitle>{nft.metadata?.name || 'Unnamed NFT'}</DialogTitle>
                <DialogDescription className="text-gray-400 pt-2">
                  {nft.metadata?.description || 'No description available.'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 items-center">
                <img
                  src={ipfsToGateway(nft.metadata?.image || '/placeholder.svg')}
                  alt={nft.metadata?.name || 'NFT Image'}
                  className="w-full max-w-xs h-auto object-cover rounded-lg"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                />
                <div className="w-full text-sm space-y-2 bg-black/20 p-3 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Token ID:</span>
                    <span>{nft.tokenId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Chain:</span>
                    <span>{nft.chain}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-gray-300">Contract Address:</span>
                    <p className="font-mono break-all">{nft.tokenAddress}</p>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
};