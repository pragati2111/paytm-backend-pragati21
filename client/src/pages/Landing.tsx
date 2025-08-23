import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MobileContainer from "@/components/MobileContainer";

export default function Landing() {
  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-6 text-center">
          <h1 className="text-2xl font-bold mb-2" data-testid="title-app">VibePay</h1>
          <p className="text-blue-100">Your Digital Wallet</p>
        </div>
        
        {/* Welcome Content */}
        <div className="flex-1 p-6 flex flex-col justify-center">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Welcome to VibePay</h2>
            <p className="text-gray-600">
              Experience seamless digital payments, wallet management, and financial services all in one place.
            </p>
          </div>
          
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
                    <i className="fas fa-wallet text-primary"></i>
                  </div>
                  <span className="text-gray-700">Digital Wallet & UPI Payments</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-secondary bg-opacity-10 rounded-full flex items-center justify-center">
                    <i className="fas fa-mobile-alt text-secondary"></i>
                  </div>
                  <span className="text-gray-700">Mobile Recharge & Bill Payments</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-accent bg-opacity-10 rounded-full flex items-center justify-center">
                    <i className="fas fa-qrcode text-accent"></i>
                  </div>
                  <span className="text-gray-700">QR Code Scan & Pay</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-500 bg-opacity-10 rounded-full flex items-center justify-center">
                    <i className="fas fa-shield-alt text-purple-500"></i>
                  </div>
                  <span className="text-gray-700">Secure & Encrypted Transactions</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="w-full bg-primary hover:bg-blue-700 text-white py-4 text-lg font-semibold"
            data-testid="button-login"
          >
            Get Started
          </Button>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              By continuing, you agree to our{" "}
              <a href="#" className="text-primary underline">Terms of Service</a> and{" "}
              <a href="#" className="text-primary underline">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </MobileContainer>
  );
}
