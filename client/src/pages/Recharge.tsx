import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { rechargeSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import MobileContainer from "@/components/MobileContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function Recharge() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(rechargeSchema),
    defaultValues: {
      phoneNumber: "",
      operator: "",
      circle: "",
      amount: "",
    },
  });

  const rechargeMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/transactions/recharge", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      toast({
        title: "Success",
        description: "Recharge successful!",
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
        description: error.message || "Failed to process recharge",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: any) => {
    rechargeMutation.mutate(data);
  };

  const popularPlans = [
    { amount: "299", validity: "28 Days", data: "2GB/Day" },
    { amount: "399", validity: "56 Days", data: "2GB/Day" },
    { amount: "599", validity: "84 Days", data: "2GB/Day" },
    { amount: "199", validity: "28 Days", data: "1GB/Day" },
  ];

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4 flex items-center">
          <button onClick={() => setLocation("/")} className="mr-4" data-testid="button-back">
            <i className="fas fa-arrow-left text-xl"></i>
          </button>
          <h1 className="text-xl font-semibold">Mobile Recharge</h1>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {/* Recharge Form */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="phoneNumber">Mobile Number</Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    placeholder="Enter mobile number"
                    {...form.register("phoneNumber")}
                    data-testid="input-phone-number"
                  />
                  {form.formState.errors.phoneNumber && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.phoneNumber.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="operator">Operator</Label>
                  <Select onValueChange={(value) => form.setValue("operator", value)}>
                    <SelectTrigger data-testid="select-operator">
                      <SelectValue placeholder="Select Operator" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="airtel">Airtel</SelectItem>
                      <SelectItem value="jio">Jio</SelectItem>
                      <SelectItem value="vi">Vi (Vodafone Idea)</SelectItem>
                      <SelectItem value="bsnl">BSNL</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.operator && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.operator.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="circle">Circle</Label>
                  <Select onValueChange={(value) => form.setValue("circle", value)}>
                    <SelectTrigger data-testid="select-circle">
                      <SelectValue placeholder="Select Circle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="delhi">Delhi NCR</SelectItem>
                      <SelectItem value="mumbai">Mumbai</SelectItem>
                      <SelectItem value="karnataka">Karnataka</SelectItem>
                      <SelectItem value="tamilnadu">Tamil Nadu</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.circle && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.circle.message}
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
                  disabled={rechargeMutation.isPending}
                  data-testid="button-recharge"
                >
                  {rechargeMutation.isPending ? "Processing..." : "Recharge Now"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Popular Plans */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Popular Plans</h3>
            <div className="grid grid-cols-2 gap-4">
              {popularPlans.map((plan, index) => (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4 text-center">
                    <p className="text-xl font-bold text-primary">₹{plan.amount}</p>
                    <p className="text-sm text-gray-600">{plan.validity}</p>
                    <p className="text-xs text-gray-500">{plan.data}</p>
                    <Button
                      onClick={() => form.setValue("amount", plan.amount)}
                      className="w-full bg-primary hover:bg-blue-700 mt-3 text-sm font-semibold"
                      data-testid={`button-plan-${index}`}
                    >
                      Select
                    </Button>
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
