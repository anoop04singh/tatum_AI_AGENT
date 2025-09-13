import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PortfolioItem } from "@/lib/types";

interface PortfolioDisplayProps {
  address: string;
  portfolio: PortfolioItem[];
}

const formatBalance = (balance: string, decimals?: number) => {
  if (typeof decimals !== 'number') {
    // Fallback for native assets or if decimals are not provided
    return parseFloat(balance).toFixed(6);
  }
  try {
    const balanceBigInt = BigInt(balance);
    const divisor = BigInt(10) ** BigInt(decimals);
    const formatted = Number(balanceBigInt * 1000000n / divisor) / 1000000;
    return formatted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
  } catch (error) {
    console.error("Error formatting balance:", error);
    return "0.00";
  }
};

export const PortfolioDisplay = ({ address, portfolio }: PortfolioDisplayProps) => {
  if (!portfolio || portfolio.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No assets found for this address.
      </div>
    );
  }

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Portfolio for <span className="font-bold text-primary">{address}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {portfolio.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-background rounded-lg">
              <div>
                <p className="font-semibold">{item.symbol}</p>
                <p className="text-sm text-muted-foreground">{formatBalance(item.balance, item.decimals)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">${parseFloat(item.usdValue).toFixed(2)}</p>
                <Badge variant="outline" className="mt-1">{item.chain.toUpperCase()}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};