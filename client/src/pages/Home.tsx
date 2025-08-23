import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import WalletCard from "@/components/WalletCard";
import QuickActions from "@/components/QuickActions";
import TransactionItem from "@/components/TransactionItem";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { type Transaction, type Offer, type Notification } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Gift, Shield, Bell } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  const { data: offers = [] } = useQuery<Offer[]>({
    queryKey: ["/api/offers"],
    enabled: !!user,
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const { data: kycStatus } = useQuery({
    queryKey: ["/api/kyc/status"],
    enabled: !!user,
  });

  const recentTransactions = transactions.slice(0, 3);
  const featuredOffers = offers.slice(0, 2);
  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  const handleAddMoney = () => {
    setLocation("/add-money");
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
            <button 
              className="relative" 
              data-testid="button-notifications"
              onClick={() => setLocation("/notifications")}
            >
              <Bell className="w-6 h-6" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
            <button onClick={() => setLocation("/qr-code")} data-testid="button-qr">
              <i className="fas fa-qrcode text-xl"></i>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <WalletCard onAddMoney={handleAddMoney} />
          
          {/* KYC Status Banner */}
          {(kycStatus as any)?.status !== 'verified' && (
            <div className="px-4 mb-6">
              <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-yellow-100 p-2 rounded-full mr-3">
                        <Shield className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">Complete KYC Verification</h4>
                        <p className="text-sm text-gray-600">
                          Increase your transaction limits and unlock premium features
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => setLocation("/kyc")}
                      data-testid="button-complete-kyc"
                    >
                      Verify
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <QuickActions />
          
          {/* Featured Offers */}
          {featuredOffers.length > 0 && (
            <div className="px-4 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <Gift className="w-5 h-5 mr-2 text-primary" />
                  Special Offers
                </h3>
                <Button 
                  variant="ghost" 
                  onClick={() => setLocation("/offers")}
                  className="text-primary text-sm font-semibold p-0"
                  data-testid="button-view-all-offers"
                >
                  View All
                </Button>
              </div>
              
              <div className="space-y-3">
                {featuredOffers.map((offer) => (
                  <Card key={offer.id} className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 mb-1">{offer.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{offer.description}</p>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className="text-xs">
                              {offer.category.replace('_', ' ').toUpperCase()}
                            </Badge>
                            {offer.cashbackPercentage && (
                              <Badge variant="outline" className="text-xs">
                                {offer.cashbackPercentage}% Cashback
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-2xl ml-4">
                          {offer.offerType === 'cashback' ? '💰' : 
                           offer.offerType === 'reward' ? '🎁' : '🎉'}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          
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
