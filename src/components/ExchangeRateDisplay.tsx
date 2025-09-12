import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ExchangeRateDisplayProps {
  currency: string;
  basePair: string;
  rate: string;
}

export const ExchangeRateDisplay = ({ currency, basePair, rate }: ExchangeRateDisplayProps) => {
  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Exchange Rate
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">
          1 {currency.toUpperCase()} = {parseFloat(rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {basePair.toUpperCase()}
        </p>
      </CardContent>
    </Card>
  );
};