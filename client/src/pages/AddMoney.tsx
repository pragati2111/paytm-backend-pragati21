import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { ArrowLeft, CreditCard, Smartphone, Building, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function AddMoney() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");

  const quickAmounts = [500, 1000, 2000, 5000];

  const createOrderMutation = useMutation({
    mutationFn: async (amount: number) => {
      const response = await apiRequest("POST", "/api/payments/create-order", { amount });
      return response.json();
    },
    onSuccess: (order) => {
      initiateRazorpayPayment(order);
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await apiRequest("POST", "/api/payments/verify", paymentData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Money Added Successfully",
        description: `₹${amount} has been added to your wallet`,
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Verification Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const initiateRazorpayPayment = (order: any) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "VibePay",
      description: "Add money to wallet",
      order_id: order.id,
      handler: function (response: any) {
        verifyPaymentMutation.mutate({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      prefill: {
        name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
        email: user?.email || "",
        contact: user?.profileImageUrl || "",
      },
      theme: {
        color: "#3B82F6",
      },
      modal: {
        ondismiss: function () {
          toast({
            title: "Payment Cancelled",
            description: "Payment was cancelled by user",
            variant: "destructive",
          });
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleAddMoney = () => {
    const amountNum = parseFloat(amount);
    
    if (!amountNum || amountNum < 10) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount of at least ₹10",
        variant: "destructive",
      });
      return;
    }

    if (amountNum > 50000) {
      toast({
        title: "Amount Limit Exceeded",
        description: "Maximum amount per transaction is ₹50,000",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate(amountNum);
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'card': return <CreditCard className="w-5 h-5" />;
      case 'upi': return <Smartphone className="w-5 h-5" />;
      case 'netbanking': return <Building className="w-5 h-5" />;
      default: return <CreditCard className="w-5 h-5" />;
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
              <CreditCard className="w-6 h-6 mr-3" />
              <div>
                <h1 className="text-xl font-bold">Add Money</h1>
                <p className="text-sm text-blue-100">Top up your VibePay wallet</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <div className="p-4 space-y-6">
            
            {/* Amount Input */}
            <Card>
              <CardHeader>
                <CardTitle>Enter Amount</CardTitle>
                <CardDescription>Minimum ₹10, Maximum ₹50,000</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="10"
                    max="50000"
                    data-testid="input-amount"
                  />
                </div>
                
                {/* Quick Amount Buttons */}
                <div>
                  <Label className="text-sm text-gray-600">Quick Select</Label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {quickAmounts.map((quickAmount) => (
                      <Button
                        key={quickAmount}
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount(quickAmount.toString())}
                        data-testid={`button-quick-amount-${quickAmount}`}
                      >
                        ₹{quickAmount}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Choose your preferred payment method</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center cursor-pointer flex-1">
                      <CreditCard className="w-5 h-5 mr-3 text-gray-600" />
                      <div>
                        <p className="font-semibold">Debit/Credit Card</p>
                        <p className="text-sm text-gray-600">Visa, Mastercard, RuPay</p>
                      </div>
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex items-center cursor-pointer flex-1">
                      <Smartphone className="w-5 h-5 mr-3 text-gray-600" />
                      <div>
                        <p className="font-semibold">UPI</p>
                        <p className="text-sm text-gray-600">Pay using UPI apps</p>
                      </div>
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <RadioGroupItem value="netbanking" id="netbanking" />
                    <Label htmlFor="netbanking" className="flex items-center cursor-pointer flex-1">
                      <Building className="w-5 h-5 mr-3 text-gray-600" />
                      <div>
                        <p className="font-semibold">Net Banking</p>
                        <p className="text-sm text-gray-600">Pay through your bank</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <Shield className="w-5 h-5 text-green-600 mt-0.5 mr-3" />
                  <div>
                    <h4 className="font-semibold text-green-800 mb-1">Secure Payment</h4>
                    <p className="text-sm text-green-700">
                      Your payment is secured with 256-bit SSL encryption. 
                      Powered by Razorpay for safe and secure transactions.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Add Money Button */}
            <Button
              onClick={handleAddMoney}
              className="w-full h-12 text-lg font-semibold"
              disabled={!amount || createOrderMutation.isPending || verifyPaymentMutation.isPending}
              data-testid="button-proceed-payment"
            >
              {createOrderMutation.isPending ? (
                "Creating Order..."
              ) : verifyPaymentMutation.isPending ? (
                "Verifying Payment..."
              ) : (
                `Add ₹${amount || "0"} to Wallet`
              )}
            </Button>
          </div>
        </div>

        <BottomNavigation activeTab="" />
      </div>
    </MobileContainer>
  );
}