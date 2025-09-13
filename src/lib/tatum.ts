import { TatumSDK, Network, Ethereum, Bitcoin, Polygon, Solana, Bsc, Celo, Arbitrum, Tezos } from '@tatumio/tatum';

const tatumApiKey = import.meta.env.VITE_TATUM_API_KEY;

const networkMap = {
  'ethereum': { network: Network.ETHEREUM, type: Ethereum },
  'ethereum-mainnet': { network: Network.ETHEREUM, type: Ethereum },
  'ethereum-sepolia': { network: Network.ETHEREUM_SEPOLIA, type: Ethereum },
  'bitcoin': { network: Network.BITCOIN, type: Bitcoin },
  'bitcoin-testnet': { network: Network.BITCOIN_TESTNET, type: Bitcoin },
  'polygon': { network: Network.POLYGON, type: Polygon },
  'polygon-amoy': { network: Network.POLYGON_AMOY, type: Polygon },
  'solana': { network: Network.SOLANA, type: Solana },
  'solana-devnet': { network: Network.SOLANA_DEVNET, type: Solana },
  'bsc': { network: Network.BINANCE_SMART_CHAIN, type: Bsc },
  'bsc-testnet': { network: Network.BINANCE_SMART_CHAIN_TESTNET, type: Bsc },
  'celo': { network: Network.CELO, type: Celo },
  'celo-testnet': { network: Network.CELO_ALFAJORES, type: Celo },
  'arbitrum': { network: Network.ARBITRUM_ONE, type: Arbitrum },
  'tezos': { network: Network.TEZOS, type: Tezos },
};

type SupportedChains = keyof typeof networkMap;

export const getTatumSdk = async (chain: SupportedChains) => {
  const networkConfig = networkMap[chain];

  if (!networkConfig) {
    throw new Error(`Unsupported chain: ${chain}`);
  }

  const tatum = await TatumSDK.init({
    network: networkConfig.network,
    apiKey: {
      v4: tatumApiKey,
    },
  });

  return tatum;
};