import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { type Offer } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Gift, Clock, Tag } from "lucide-react";

export default function Offers() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: offers = [], isLoading } = useQuery<Offer[]>({
    queryKey: ["/api/offers"],
    enabled: !!user,
  });

  const categorizeOffers = (offers: Offer[]) => {
    const categories = {
      recharge: offers.filter(o => o.category === 'recharge'),
      bill_payment: offers.filter(o => o.category === 'bill_payment'),
      add_money: offers.filter(o => o.category === 'add_money'),
      send_money: offers.filter(o => o.category === 'send_money'),
    };
    return categories;
  };

  const categorizedOffers = categorizeOffers(offers);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'recharge': return '📱';
      case 'bill_payment': return '💡';
      case 'add_money': return '💰';
      case 'send_money': return '🚀';
      default: return '🎁';
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'recharge': return 'Mobile Recharge';
      case 'bill_payment': return 'Bill Payments';
      case 'add_money': return 'Add Money';
      case 'send_money': return 'Money Transfer';
      default: return category;
    }
  };

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="text-white hover:bg-white/20 mr-3 p-2"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center">
              <Gift className="w-6 h-6 mr-3" />
              <div>
                <h1 className="text-xl font-bold">Special Offers</h1>
                <p className="text-sm text-blue-100">Save more with every transaction</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          {offers.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Gift className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No Offers Available</h3>
              <p className="text-gray-600">Check back later for exciting cashback offers!</p>
            </div>
          ) : (
            <div className="p-4 space-y-6">
              {Object.entries(categorizedOffers).map(([category, categoryOffers]) => {
                if (categoryOffers.length === 0) return null;
                
                return (
                  <div key={category}>
                    <div className="flex items-center mb-4">
                      <span className="text-2xl mr-3">{getCategoryIcon(category)}</span>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-800">{getCategoryName(category)}</h2>
                        <p className="text-sm text-gray-600">{categoryOffers.length} offers available</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {categoryOffers.map((offer) => (
                        <Card key={offer.id} className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center mb-2">
                                  <h3 className="font-semibold text-gray-800 mr-2">{offer.title}</h3>
                                  <div className="text-xl">
                                    {offer.offerType === 'cashback' ? '💰' : 
                                     offer.offerType === 'reward' ? '🎁' : '🎉'}
                                  </div>
                                </div>
                                
                                <p className="text-sm text-gray-600 mb-3">{offer.description}</p>
                                
                                <div className="flex flex-wrap gap-2 mb-3">
                                  <Badge variant="secondary" className="text-xs">
                                    <Tag className="w-3 h-3 mr-1" />
                                    {offer.offerType.toUpperCase()}
                                  </Badge>
                                  
                                  {offer.cashbackPercentage && (
                                    <Badge variant="outline" className="text-xs">
                                      {offer.cashbackPercentage}% Cashback
                                    </Badge>
                                  )}
                                  
                                  {offer.maxCashback && (
                                    <Badge variant="outline" className="text-xs">
                                      Max ₹{offer.maxCashback}
                                    </Badge>
                                  )}
                                  
                                  {offer.minTransactionAmount && (
                                    <Badge variant="outline" className="text-xs">
                                      Min ₹{offer.minTransactionAmount}
                                    </Badge>
                                  )}
                                </div>
                                
                                <div className="flex items-center text-xs text-gray-500">
                                  <Clock className="w-3 h-3 mr-1" />
                                  Valid till {formatDate(offer.validTo)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
              
              {/* Terms and Conditions */}
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Terms & Conditions</h3>
                  <ul className="text-xs text-gray-600 space-y-1">
                    <li>• Cashback will be credited within 24-48 hours of successful transaction</li>
                    <li>• Offers are valid for limited time and subject to change</li>
                    <li>• Maximum cashback limits apply as mentioned in each offer</li>
                    <li>• Offers cannot be combined with other promotions</li>
                    <li>• VibePay reserves the right to modify or cancel offers anytime</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <BottomNavigation activeTab="offers" />
      </div>
    </MobileContainer>
  );
}