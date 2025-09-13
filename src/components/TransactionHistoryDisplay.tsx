import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Transaction } from "@/lib/types";

interface TransactionHistoryDisplayProps {
  address: string;
  transactions: Transaction[];
  chain: string;
}

export const TransactionHistoryDisplay = ({ address, transactions, chain }: TransactionHistoryDisplayProps) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No transactions found for this address on the {chain} network.
      </div>
    );
  }

  const getFromTo = (tx: Transaction) => {
    if (tx.transactionSubtype === 'outgoing') {
      return { from: tx.address, to: tx.counterAddress };
    }
    if (tx.transactionSubtype === 'incoming') {
      return { from: tx.counterAddress, to: tx.address };
    }
    // Fallback for zero-transfer or other types
    return { from: tx.address, to: tx.counterAddress };
  };

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Recent Transactions for <span className="font-bold text-primary truncate w-40 inline-block align-middle">{address}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.slice(0, 5).map((tx) => {
            const { from, to } = getFromTo(tx);
            return (
              <div key={tx.hash} className="p-3 bg-background rounded-lg text-xs break-all">
                <div className="flex justify-between items-center">
                  <p className="font-semibold truncate w-48" title={tx.hash}>Hash: {tx.hash}</p>
                  <Badge variant="outline">{tx.transactionSubtype.toUpperCase()}</Badge>
                </div>
                <p className="mt-1">From: <span className="font-mono">{from || 'N/A'}</span></p>
                <p>To: <span className="font-mono">{to || 'N/A'}</span></p>
                <p>Amount: <span className="font-semibold">{tx.amount}</span> <span className="text-muted-foreground">{tx.transactionType}</span></p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};