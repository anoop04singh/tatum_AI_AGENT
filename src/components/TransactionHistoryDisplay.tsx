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

  return (
    <Card className="max-w-xl bg-secondary border-none shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-medium">
          Recent Transactions for <span className="font-bold text-primary truncate w-40 inline-block align-middle">{address}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.slice(0, 5).map((tx) => (
            <div key={tx.hash} className="p-3 bg-background rounded-lg text-xs break-all">
              <div className="flex justify-between items-center">
                <p className="font-semibold truncate w-48" title={tx.hash}>Hash: {tx.hash}</p>
                <Badge variant={tx.transactionType === 'incoming' ? 'default' : 'secondary'}>{tx.transactionType.toUpperCase()}</Badge>
              </div>
              <p className="mt-1">From: <span className="font-mono">{tx.transactionType === 'incoming' ? tx.counterAddress : tx.address}</span></p>
              <p>To: <span className="font-mono">{tx.transactionType === 'incoming' ? tx.address : tx.counterAddress}</span></p>
              <p>Amount: <span className="font-semibold">{tx.amount}</span></p>
              <p className="text-muted-foreground">Block: {tx.blockNumber}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};