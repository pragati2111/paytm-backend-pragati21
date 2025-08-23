import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface WalletCardProps {
  onAddMoney: () => void;
}

export default function WalletCard({ onAddMoney }: WalletCardProps) {
  const { user } = useAuth();

  const { data: walletData } = useQuery<{ balance: string }>({
    queryKey: ["/api/wallet/balance"],
    enabled: !!user,
  });

  const balance = user?.walletBalance || walletData?.balance || "0.00";

  return (
    <Card className="bg-gradient-to-r from-primary to-blue-600 text-white p-6 m-4 shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-blue-100 text-sm">Wallet Balance</p>
          <p className="text-3xl font-bold" data-testid="text-wallet-balance">
            ₹{balance}
          </p>
        </div>
        <Button 
          onClick={onAddMoney}
          className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 text-sm font-semibold"
          data-testid="button-add-money"
        >
          Add Money
        </Button>
      </div>
      <div className="flex justify-between text-sm text-blue-100">
        <span>
          UPI ID: <span className="font-semibold" data-testid="text-upi-id">
            {user?.upiId || "user@vibepay"}
          </span>
        </span>
        <button data-testid="button-copy-upi">
          <i className="fas fa-copy"></i>
        </button>
      </div>
    </Card>
  );
}
