import { PortfolioItem } from "@/lib/types";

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
          <div key={`${nft.tokenAddress}-${nft.tokenId}`} className="bg-black/20 rounded-lg overflow-hidden group transition-all hover:shadow-md">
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
        ))}
      </div>
    </div>
  );
};