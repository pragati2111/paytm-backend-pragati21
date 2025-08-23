import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import WalletCard from "@/components/WalletCard";
import QuickActions from "@/components/QuickActions";
import TransactionItem from "@/components/TransactionItem";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { type Transaction } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  const recentTransactions = transactions.slice(0, 3);

  const handleAddMoney = async () => {
    // Mock add money functionality
    const amount = prompt("Enter amount to add:");
    if (amount && parseFloat(amount) > 0) {
      try {
        const response = await fetch('/api/wallet/add-money', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ amount }),
        });
        
        if (response.ok) {
          window.location.reload();
        }
      } catch (error) {
        console.error('Failed to add money:', error);
      }
    }
  };

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
              <span className="text-primary font-semibold" data-testid="text-user-initials">
                {user?.firstName?.[0] || "U"}{user?.lastName?.[0] || ""}
              </span>
            </div>
            <div>
              <p className="text-sm text-blue-100">Welcome back,</p>
              <p className="font-semibold" data-testid="text-user-name">
                {user?.firstName || "User"}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative" data-testid="button-notifications">
              <i className="fas fa-bell text-xl"></i>
              <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </button>
            <button onClick={() => setLocation("/qr-code")} data-testid="button-qr">
              <i className="fas fa-qrcode text-xl"></i>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <WalletCard onAddMoney={handleAddMoney} />
          <QuickActions />
          
          {/* Recent Transactions */}
          <div className="px-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Recent Transactions</h3>
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/history")}
                className="text-primary text-sm font-semibold p-0"
                data-testid="button-view-all-transactions"
              >
                View All
              </Button>
            </div>
            
            <div className="space-y-3">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <TransactionItem key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <i className="fas fa-receipt text-4xl mb-4 opacity-50"></i>
                  <p>No transactions yet</p>
                  <p className="text-sm">Start using VibePay to see your transactions here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <BottomNavigation activeTab="home" />
      </div>
    </MobileContainer>
  );
}
