import { TatumSDK, Network, Ethereum, Bitcoin, Polygon, Solana, Bsc, Celo, Arbitrum, Tezos, Extension } from '@tatumio/tatum';

const tatumApiKey = import.meta.env.VITE_TATUM_API_KEY;

const networkMap = {
  // Ethereum aliases
  'ethereum': { network: Network.ETHEREUM, type: Ethereum },
  'eth': { network: Network.ETHEREUM, type: Ethereum },
  'ethereum-mainnet': { network: Network.ETHEREUM, type: Ethereum },
  'sepolia': { network: Network.ETHEREUM_SEPOLIA, type: Ethereum },
  'ethereum-sepolia': { network: Network.ETHEREUM_SEPOLIA, type: Ethereum },
  
  // Bitcoin aliases
  'bitcoin': { network: Network.BITCOIN, type: Bitcoin },
  'btc': { network: Network.BITCOIN, type: Bitcoin },
  'bitcoin-testnet': { network: Network.BITCOIN_TESTNET, type: Bitcoin },

  // Polygon aliases
  'polygon': { network: Network.POLYGON, type: Polygon },
  'matic': { network: Network.POLYGON, type: Polygon },
  'polygon-amoy': { network: Network.POLYGON_AMOY, type: Polygon },
  'amoy': { network: Network.POLYGON_AMOY, type: Polygon },

  // Solana aliases
  'solana': { network: Network.SOLANA, type: Solana },
  'sol': { network: Network.SOLANA, type: Solana },
  'solana-devnet': { network: Network.SOLANA_DEVNET, type: Solana },

  // Binance Smart Chain aliases
  'bsc': { network: Network.BINANCE_SMART_CHAIN, type: Bsc },
  'binance-smart-chain': { network: Network.BINANCE_SMART_CHAIN, type: Bsc },
  'bsc-testnet': { network: Network.BINANCE_SMART_CHAIN_TESTNET, type: Bsc },

  // Other chains
  'celo': { network: Network.CELO, type: Celo },
  'celo-testnet': { network: Network.CELO_ALFAJORES, type: Celo },
  'arbitrum': { network: Network.ARBITRUM_ONE, type: Arbitrum },
  'arb': { network: Network.ARBITRUM_ONE, type: Arbitrum },
  'tezos': { network: Network.TEZOS, type: Tezos },
  'xtz': { network: Network.TEZOS, type: Tezos },
};

type SupportedChains = keyof typeof networkMap;

export const getTatumSdk = async (chain: SupportedChains, extensions?: Extension[]) => {
  const networkConfig = networkMap[chain];

  if (!networkConfig) {
    throw new Error(`Unsupported or unrecognized chain: "${chain}"`);
  }

  const tatum = await TatumSDK.init({
    network: networkConfig.network,
    apiKey: {
      v4: tatumApiKey,
    },
    configureExtensions: extensions,
  });

  return tatum;
};