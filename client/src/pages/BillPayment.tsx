import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { billPaymentSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import MobileContainer from "@/components/MobileContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function BillPayment() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(billPaymentSchema),
    defaultValues: {
      category: "",
      billNumber: "",
      amount: "",
    },
  });

  const billPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/transactions/bill-payment", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      toast({
        title: "Success",
        description: "Bill payment successful!",
      });
      setLocation("/");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to process bill payment",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: any) => {
    billPaymentMutation.mutate(data);
  };

  const billCategories = [
    { name: "Electricity", icon: "fas fa-bolt", color: "yellow-500" },
    { name: "Water", icon: "fas fa-tint", color: "blue-500" },
    { name: "Gas", icon: "fas fa-fire", color: "red-500" },
    { name: "DTH", icon: "fas fa-satellite-dish", color: "purple-500" },
  ];

  const recentBills = [
    {
      category: "Electricity",
      provider: "MSEB - Mumbai",
      amount: "1,245",
      due: "15 Mar",
      icon: "fas fa-bolt",
      color: "yellow-500",
    },
    {
      category: "Water",
      provider: "BMC - Mumbai",
      amount: "650",
      due: "20 Mar",
      icon: "fas fa-tint",
      color: "blue-500",
    },
  ];

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4 flex items-center">
          <button onClick={() => setLocation("/")} className="mr-4" data-testid="button-back">
            <i className="fas fa-arrow-left text-xl"></i>
          </button>
          <h1 className="text-xl font-semibold">Bill Payments</h1>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {/* Bill Categories */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {billCategories.map((category, index) => (
              <button
                key={index}
                onClick={() => form.setValue("category", category.name)}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow"
                data-testid={`button-category-${category.name.toLowerCase()}`}
              >
                <div className={`w-12 h-12 bg-${category.color} bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-3`}>
                  <i className={`${category.icon} text-${category.color} text-xl`}></i>
                </div>
                <p className="font-semibold text-gray-800">{category.name}</p>
              </button>
            ))}
          </div>

          {/* Bill Payment Form */}
          {form.watch("category") && (
            <Card className="mb-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Pay {form.watch("category")} Bill
                </h3>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="billNumber">Bill Number / Consumer ID</Label>
                    <Input
                      id="billNumber"
                      placeholder="Enter bill number"
                      {...form.register("billNumber")}
                      data-testid="input-bill-number"
                    />
                    {form.formState.errors.billNumber && (
                      <p className="text-red-500 text-sm mt-1">
                        {form.formState.errors.billNumber.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                        ₹
                      </span>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Enter amount"
                        className="pl-8"
                        {...form.register("amount")}
                        data-testid="input-amount"
                      />
                    </div>
                    {form.formState.errors.amount && (
                      <p className="text-red-500 text-sm mt-1">
                        {form.formState.errors.amount.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-blue-700"
                    disabled={billPaymentMutation.isPending}
                    data-testid="button-pay-bill"
                  >
                    {billPaymentMutation.isPending ? "Processing..." : "Pay Bill"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Recent Bills */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Bills</h3>
            <div className="space-y-3">
              {recentBills.map((bill, index) => (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 bg-${bill.color} bg-opacity-10 rounded-full flex items-center justify-center mr-3`}>
                        <i className={`${bill.icon} text-${bill.color}`}></i>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{bill.category} Bill</p>
                        <p className="text-sm text-gray-500">{bill.provider}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">₹{bill.amount}</p>
                      <p className="text-sm text-red-500">Due: {bill.due}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MobileContainer>
  );
}
