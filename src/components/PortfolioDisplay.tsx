import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PortfolioItem {
  symbol: string;
  balance: string;
  usdValue: string;
  chain: string;
}

interface PortfolioDisplayProps {
  address: string;
  portfolio: PortfolioItem[];
}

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
                <p className="text-sm text-muted-foreground">{parseFloat(item.balance).toFixed(6)}</p>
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