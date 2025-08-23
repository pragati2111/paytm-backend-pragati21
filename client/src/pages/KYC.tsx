import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { ArrowLeft, Shield, CheckCircle, Clock, XCircle, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function KYC() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    documentType: "aadhaar" as "aadhaar" | "pan" | "license",
    aadhaarNumber: "",
    panNumber: "",
    documentUrl: "",
  });

  const { data: kycStatus } = useQuery({
    queryKey: ["/api/kyc/status"],
    enabled: !!user,
  });

  const submitKycMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/kyc/submit", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kyc/status"] });
      toast({
        title: "KYC Submitted Successfully",
        description: "Your documents are under review. We'll notify you once verified.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (formData.documentType === "aadhaar" && !formData.aadhaarNumber) {
      toast({
        title: "Missing Information",
        description: "Please enter your Aadhaar number",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.documentType === "pan" && !formData.panNumber) {
      toast({
        title: "Missing Information", 
        description: "Please enter your PAN number",
        variant: "destructive",
      });
      return;
    }

    submitKycMutation.mutate(formData);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'pending': return <Clock className="w-6 h-6 text-yellow-600" />;
      case 'rejected': return <XCircle className="w-6 h-6 text-red-600" />;
      default: return <Shield className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-green-600';
      case 'pending': return 'text-yellow-600'; 
      case 'rejected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'verified': return 'Your KYC is verified! You can now enjoy higher transaction limits.';
      case 'pending': return 'Your documents are being reviewed. This usually takes 24-48 hours.';
      case 'rejected': return 'Your KYC was rejected. Please submit valid documents.';
      default: return 'Complete your KYC verification to unlock premium features.';
    }
  };

  const currentStatus = (kycStatus as any)?.status || 'not_submitted';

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
              <Shield className="w-6 h-6 mr-3" />
              <div>
                <h1 className="text-xl font-bold">KYC Verification</h1>
                <p className="text-sm text-blue-100">Secure your account with identity verification</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <div className="p-4 space-y-6">
            
            {/* Status Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {getStatusIcon(currentStatus)}
                  <div className="ml-3">
                    <h3 className={`font-semibold ${getStatusColor(currentStatus)}`}>
                      {currentStatus === 'not_submitted' ? 'KYC Not Submitted' :
                       currentStatus === 'verified' ? 'KYC Verified' :
                       currentStatus === 'pending' ? 'Under Review' :
                       'KYC Rejected'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {getStatusMessage(currentStatus)}
                    </p>
                  </div>
                </div>
                
                {currentStatus === 'verified' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-800 mb-2">Benefits Unlocked:</h4>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Higher transaction limits (₹1,00,000/month)</li>
                      <li>• Priority customer support</li>
                      <li>• Access to premium features</li>
                      <li>• Enhanced security protection</li>
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* KYC Form */}
            {(currentStatus === 'not_submitted' || currentStatus === 'rejected') && (
              <Card>
                <CardHeader>
                  <CardTitle>Submit KYC Documents</CardTitle>
                  <CardDescription>
                    Choose your document type and enter the details to verify your identity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Document Type Selection */}
                    <div>
                      <Label className="text-base font-semibold">Select Document Type</Label>
                      <RadioGroup
                        value={formData.documentType}
                        onValueChange={(value) => 
                          setFormData(prev => ({ ...prev, documentType: value as any }))
                        }
                        className="mt-3"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="aadhaar" id="aadhaar" />
                          <Label htmlFor="aadhaar">Aadhaar Card</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="pan" id="pan" />
                          <Label htmlFor="pan">PAN Card</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="license" id="license" />
                          <Label htmlFor="license">Driving License</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Document Number Input */}
                    {formData.documentType === "aadhaar" && (
                      <div>
                        <Label htmlFor="aadhaarNumber">Aadhaar Number</Label>
                        <Input
                          id="aadhaarNumber"
                          type="text"
                          placeholder="1234 5678 9012"
                          value={formData.aadhaarNumber}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            aadhaarNumber: e.target.value
                          }))}
                          maxLength={12}
                          data-testid="input-aadhaar-number"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Enter your 12-digit Aadhaar number
                        </p>
                      </div>
                    )}

                    {formData.documentType === "pan" && (
                      <div>
                        <Label htmlFor="panNumber">PAN Number</Label>
                        <Input
                          id="panNumber"
                          type="text"
                          placeholder="ABCDE1234F"
                          value={formData.panNumber}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            panNumber: e.target.value.toUpperCase()
                          }))}
                          maxLength={10}
                          data-testid="input-pan-number"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Enter your 10-character PAN number
                        </p>
                      </div>
                    )}

                    {/* Document Upload Note */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <Upload className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
                        <div>
                          <h4 className="font-semibold text-blue-800 mb-1">Document Upload</h4>
                          <p className="text-sm text-blue-700">
                            For demo purposes, document upload is simulated. 
                            In production, you would upload clear photos of your documents here.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitKycMutation.isPending}
                      data-testid="button-submit-kyc"
                    >
                      {submitKycMutation.isPending ? "Submitting..." : "Submit for Verification"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Info Cards */}
            <div className="grid grid-cols-1 gap-4">
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-800 mb-2">📋 Required Documents</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Government-issued ID (Aadhaar/PAN/License)</li>
                    <li>• Clear, readable document images</li>
                    <li>• Matching personal information</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-800 mb-2">🔒 Security & Privacy</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Your documents are encrypted and secure</li>
                    <li>• Used only for identity verification</li>
                    <li>• Compliant with data protection laws</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <BottomNavigation activeTab="profile" />
      </div>
    </MobileContainer>
  );
}