import { useState } from "react";
import { useLocation } from "wouter";
import MobileContainer from "@/components/MobileContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function QRCode() {
  const [, setLocation] = useLocation();
  const [showMyQR, setShowMyQR] = useState(false);

  return (
    <MobileContainer>
      <div className="flex flex-col h-full bg-black">
        {/* Header */}
        <div className="bg-primary text-white p-4 flex items-center">
          <button onClick={() => setLocation("/")} className="mr-4" data-testid="button-close">
            <i className="fas fa-times text-xl"></i>
          </button>
          <h1 className="text-xl font-semibold">
            {showMyQR ? "My QR Code" : "Scan & Pay"}
          </h1>
        </div>

        {!showMyQR ? (
          <>
            {/* Scanner View */}
            <div className="flex-1 relative flex items-center justify-center">
              <div className="relative">
                <div className="w-64 h-64 border-2 border-white rounded-lg relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-white text-center" data-testid="text-scan-instruction">
                      Point camera at QR code
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="bg-white p-4 rounded-t-3xl">
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4"></div>
              <Button
                onClick={() => setShowMyQR(true)}
                className="w-full bg-primary hover:bg-blue-700 text-white py-4 mb-3"
                data-testid="button-show-my-qr"
              >
                <i className="fas fa-qrcode mr-2"></i>
                Show My QR Code
              </Button>
              <Button
                variant="outline"
                className="w-full py-4"
                data-testid="button-select-gallery"
              >
                <i className="fas fa-image mr-2"></i>
                Select from Gallery
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* My QR Code View */}
            <div className="flex-1 bg-white flex flex-col items-center justify-center p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">My QR Code</h2>
                <p className="text-gray-600">Scan this code to pay me</p>
              </div>

              {/* QR Code Placeholder */}
              <Card className="p-6 mb-6">
                <CardContent className="p-0">
                  <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <i className="fas fa-qrcode text-6xl text-gray-400 mb-4"></i>
                      <p className="text-gray-500" data-testid="text-qr-placeholder">
                        QR Code
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* User Info */}
              <div className="text-center mb-6">
                <p className="text-lg font-semibold text-gray-800" data-testid="text-user-name">
                  John Doe
                </p>
                <p className="text-gray-600" data-testid="text-upi-id">
                  johndoe@vibepay
                </p>
              </div>

              {/* Actions */}
              <div className="flex space-x-4 w-full">
                <Button
                  variant="outline"
                  className="flex-1"
                  data-testid="button-share-qr"
                >
                  <i className="fas fa-share mr-2"></i>
                  Share
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  data-testid="button-download-qr"
                >
                  <i className="fas fa-download mr-2"></i>
                  Download
                </Button>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="bg-white p-4 border-t border-gray-200">
              <Button
                onClick={() => setShowMyQR(false)}
                variant="ghost"
                className="w-full"
                data-testid="button-back-to-scan"
              >
                <i className="fas fa-camera mr-2"></i>
                Back to Scanner
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileContainer>
  );
}
