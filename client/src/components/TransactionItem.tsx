import { Card, CardContent } from "@/components/ui/card";

interface TransactionItemProps {
  transaction: {
    id: string;
    type: string;
    amount: string;
    description: string | null;
    status: string;
    transactionId: string;
    createdAt: Date | null;
    recipientPhone?: string | null;
    metadata?: any;
  };
  detailed?: boolean;
}

export default function TransactionItem({ transaction, detailed = false }: TransactionItemProps) {
  const getTransactionIcon = () => {
    switch (transaction.type) {
      case "send":
        return { icon: "fas fa-arrow-up", color: "secondary" };
      case "receive":
        return { icon: "fas fa-arrow-down", color: "secondary" };
      case "recharge":
        return { icon: "fas fa-mobile-alt", color: "accent" };
      case "bill_payment":
        return { icon: "fas fa-file-invoice", color: "purple-500" };
      case "add_money":
        return { icon: "fas fa-plus", color: "secondary" };
      default:
        return { icon: "fas fa-exchange-alt", color: "gray-500" };
    }
  };

  const getAmountDisplay = () => {
    const isPositive = transaction.type === "receive" || transaction.type === "add_money";
    const sign = isPositive ? "+" : "-";
    const colorClass = isPositive ? "text-secondary" : "text-red-600";
    
    return (
      <span className={`font-semibold ${colorClass}`}>
        {sign}₹{transaction.amount}
      </span>
    );
  };

  const formatDate = (dateString: Date | null) => {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return `Today, ${date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })}`;
    } else if (diffDays === 2) {
      return `Yesterday, ${date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })}`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
  };

  const { icon, color } = getTransactionIcon();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <div className={`w-10 h-10 bg-${color} bg-opacity-10 rounded-full flex items-center justify-center mr-3`}>
              <i className={`${icon} text-${color}`}></i>
            </div>
            <div>
              <p className="font-semibold text-gray-800" data-testid="text-transaction-description">
                {transaction.description || 'Transaction'}
              </p>
              <p className="text-sm text-gray-500" data-testid="text-transaction-date">
                {formatDate(transaction.createdAt)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p data-testid="text-transaction-amount">{getAmountDisplay()}</p>
            <p className={`text-sm ${
              transaction.status === "success" ? "text-secondary" : 
              transaction.status === "failed" ? "text-red-500" : "text-yellow-500"
            }`} data-testid="text-transaction-status">
              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
            </p>
          </div>
        </div>
        {detailed && (
          <div className="text-xs text-gray-500 flex justify-between">
            <span data-testid="text-transaction-id">TXN ID: {transaction.transactionId}</span>
            <span>{formatDate(transaction.createdAt)}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
