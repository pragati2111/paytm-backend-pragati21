import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import SendMoney from "@/pages/SendMoney";
import Recharge from "@/pages/Recharge";
import BillPayment from "@/pages/BillPayment";
import QRCode from "@/pages/QRCode";
import TransactionHistory from "@/pages/TransactionHistory";
import Profile from "@/pages/Profile";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/send-money" component={SendMoney} />
          <Route path="/recharge" component={Recharge} />
          <Route path="/bill-payment" component={BillPayment} />
          <Route path="/qr-code" component={QRCode} />
          <Route path="/history" component={TransactionHistory} />
          <Route path="/profile" component={Profile} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
