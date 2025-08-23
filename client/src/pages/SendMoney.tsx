import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { sendMoneySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import MobileContainer from "@/components/MobileContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function SendMoney() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(sendMoneySchema),
    defaultValues: {
      recipient: "",
      amount: "",
      message: "",
    },
  });

  const sendMoneyMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/transactions/send-money", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      toast({
        title: "Success",
        description: "Money sent successfully!",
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
        description: error.message || "Failed to send money",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: any) => {
    sendMoneyMutation.mutate(data);
  };

  const recentContacts = [
    { initials: "AK", name: "Alex Kumar", phone: "9876543210" },
    { initials: "SW", name: "Sarah Wilson", phone: "9876543211" },
    { initials: "MJ", name: "Mike Johnson", phone: "9876543212" },
  ];

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4 flex items-center">
          <button onClick={() => setLocation("/")} className="mr-4" data-testid="button-back">
            <i className="fas fa-arrow-left text-xl"></i>
          </button>
          <h1 className="text-xl font-semibold">Send Money</h1>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {/* Recent Contacts */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Contacts</h3>
            <div className="flex space-x-4 overflow-x-auto pb-2">
              {recentContacts.map((contact, index) => (
                <button
                  key={index}
                  onClick={() => form.setValue("recipient", contact.phone)}
                  className="flex flex-col items-center flex-shrink-0"
                  data-testid={`button-contact-${index}`}
                >
                  <div className="w-16 h-16 bg-primary bg-opacity-10 rounded-full flex items-center justify-center mb-2">
                    <span className="text-primary font-semibold">{contact.initials}</span>
                  </div>
                  <span className="text-xs text-center">{contact.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Send Money Form */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Send to New Contact</h3>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="recipient">Phone Number or UPI ID</Label>
                  <Input
                    id="recipient"
                    placeholder="Enter phone number or UPI ID"
                    {...form.register("recipient")}
                    data-testid="input-recipient"
                  />
                  {form.formState.errors.recipient && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.recipient.message}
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
                      placeholder="0.00"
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

                <div>
                  <Label htmlFor="message">Message (Optional)</Label>
                  <Input
                    id="message"
                    placeholder="Add a note"
                    {...form.register("message")}
                    data-testid="input-message"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-blue-700"
                  disabled={sendMoneyMutation.isPending}
                  data-testid="button-send-money"
                >
                  {sendMoneyMutation.isPending ? "Sending..." : "Send Money"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </MobileContainer>
  );
}
