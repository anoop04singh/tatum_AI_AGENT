import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SimulationResponse } from "@/lib/types";
import { ArrowRight } from "lucide-react";

interface TransactionSimulationDisplayProps {
  data: SimulationResponse;
}

export const TransactionSimulationDisplay = ({ data }: TransactionSimulationDisplayProps) => {
  const { status, transactionDetails, balanceChanges, tokenTransfers } = data;

  const renderBalanceChanges = (changes: Record<string, { from: number; to: number }>) => {
    return Object.entries(changes).map(([address, change]) => (
      <div key={address} className="text-xs break-all">
        <p className="font-semibold truncate" title={address}>{address}</p>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>{change.from.toFixed(6)}</span>
          <ArrowRight className="h-3 w-3" />
          <span>{change.to.toFixed(6)}</span>
        </div>
      </div>
    ));
  };

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-base font-medium">Transaction Simulation</CardTitle>
          <Badge variant={status === 'success' ? 'default' : 'destructive'}>{status.toUpperCase()}</Badge>
        </div>
        <CardDescription>Predicted outcome of the transaction</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="p-3 bg-background rounded-lg space-y-1 text-xs break-all">
          <p><strong>From:</strong> {transactionDetails.from}</p>
          <p><strong>To:</strong> {transactionDetails.to}</p>
          <p><strong>Contract:</strong> {transactionDetails.tokenContractAddress}</p>
        </div>
        
        {Object.keys(tokenTransfers).length > 0 && (
          <div>
            <h4 className="font-semibold mb-2 text-sm">Token Transfers</h4>
            <div className="p-3 bg-background rounded-lg space-y-2">
              {Object.entries(tokenTransfers).map(([tokenAddress, transferData]) => (
                <div key={tokenAddress}>
                  <p className="font-bold">{transferData.name} ({transferData.symbol})</p>
                  {renderBalanceChanges(Object.fromEntries(Object.entries(transferData).filter(([key]) => key.startsWith('0x'))))}
                </div>
              ))}
            </div>
          </div>
        )}

        {Object.keys(balanceChanges).length > 0 && (
          <div>
            <h4 className="font-semibold mb-2 text-sm">Native Balance Changes</h4>
            <div className="p-3 bg-background rounded-lg space-y-2">
              {renderBalanceChanges(balanceChanges)}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};