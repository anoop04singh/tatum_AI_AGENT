import { Badge } from "@/components/ui/badge";
import { PortfolioItem } from "@/lib/types";

interface PortfolioDisplayProps {
  address: string;
  portfolio: PortfolioItem[];
}

const formatBalance = (balance: string, decimals?: number) => {
  // Native token balances from the API are often decimal strings (e.g., "0.123"),
  // which cannot be converted to BigInt. We check for a decimal point to handle these.
  if (balance.includes('.')) {
    return parseFloat(balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
  }

  // For fungible tokens, the balance is a large integer string (smallest unit).
  // We use the provided decimals to format it correctly.
  if (typeof decimals === 'number' && decimals > 0) {
    try {
      const balanceBigInt = BigInt(balance);
      const divisor = BigInt(10) ** BigInt(decimals);
      // Use precise multiplication to preserve some decimal places without floating point errors
      const formatted = Number(balanceBigInt * 1000000n / divisor) / 1000000;
      return formatted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
    } catch (error) {
      console.error("Error formatting balance:", error);
      // Fallback if BigInt conversion fails for an unexpected reason.
      return parseFloat(balance).toLocaleString();
    }
  }

  // Fallback for integers without decimals or other cases.
  return parseFloat(balance).toLocaleString();
};


export const PortfolioDisplay = ({ address, portfolio }: PortfolioDisplayProps) => {
  if (!portfolio || portfolio.length === 0) {
    return (
      <div className="p-4 text-center">
        No assets found for this address.
      </div>
    );
  }

  return (
    <div className="w-[450px] space-y-4">
      <div>
        <h3 className="text-base font-semibold">
          Portfolio
        </h3>
        <p className="text-sm text-gray-300 truncate" title={address}>{address}</p>
      </div>
      <div className="space-y-3">
        {portfolio.map((item, index) => (
          <div key={index} className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
            <div>
              <p className="font-semibold">{item.asset || item.tokenAddress}</p>
              <p className="text-sm text-gray-300">{formatBalance(item.balance, item.decimals)}</p>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="mt-1 border-white/30 text-white">{item.type.toUpperCase()}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};