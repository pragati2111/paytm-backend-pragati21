import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import MobileContainer from "@/components/MobileContainer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Profile() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const menuItems = [
    {
      icon: "fas fa-id-card",
      label: "KYC Verification",
      action: () => setLocation("/kyc"),
    },
    {
      icon: "fas fa-gift",
      label: "Offers & Rewards",
      action: () => setLocation("/offers"),
    },
    {
      icon: "fas fa-bell",
      label: "Notifications",
      action: () => setLocation("/notifications"),
    },
    {
      icon: "fas fa-credit-card",
      label: "Payment Methods",
      action: () => setLocation("/add-money"),
    },
    {
      icon: "fas fa-headset",
      label: "Chat Support",
      action: () => setLocation("/chat"),
    },
    {
      icon: "fas fa-shield-alt",
      label: "Security & Privacy",
      action: () => {},
    },
  ];

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4">
          <h2 className="text-xl font-bold">Profile</h2>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <div className="p-4">
            {/* User Profile */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mr-4">
                    <span className="text-white text-xl font-bold" data-testid="text-user-initials">
                      {user?.firstName?.[0] || "U"}{user?.lastName?.[0] || ""}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800" data-testid="text-user-full-name">
                      {user?.firstName} {user?.lastName}
                    </h3>
                    <p className="text-gray-500" data-testid="text-user-email">
                      {user?.email}
                    </p>
                    <p className="text-sm text-secondary" data-testid="text-kyc-status">
                      KYC Verified ✓
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-edit-profile"
                >
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Menu Options */}
            <div className="space-y-2">
              {menuItems.map((item, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full flex items-center justify-between p-4 h-auto bg-white border border-gray-100 rounded-xl hover:shadow-md"
                  onClick={item.action}
                  data-testid={`button-menu-${index}`}
                >
                  <div className="flex items-center">
                    <i className={`${item.icon} text-primary w-6`}></i>
                    <span className="ml-4 font-medium">{item.label}</span>
                  </div>
                  <i className="fas fa-chevron-right text-gray-400"></i>
                </Button>
              ))}

              {/* Logout Button */}
              <Button
                variant="ghost"
                className="w-full flex items-center justify-between p-4 h-auto bg-white border border-gray-100 rounded-xl hover:shadow-md"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <div className="flex items-center">
                  <i className="fas fa-sign-out-alt text-red-500 w-6"></i>
                  <span className="ml-4 font-medium text-red-500">Logout</span>
                </div>
                <i className="fas fa-chevron-right text-gray-400"></i>
              </Button>
            </div>
          </div>
        </div>

        <BottomNavigation activeTab="profile" />
      </div>
    </MobileContainer>
  );
}
