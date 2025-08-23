import { useLocation } from "wouter";

interface BottomNavigationProps {
  activeTab: string;
}

export default function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const [, setLocation] = useLocation();

  const tabs = [
    { key: "home", label: "Home", icon: "fas fa-home", path: "/" },
    { key: "history", label: "History", icon: "fas fa-history", path: "/history" },
    { key: "qr", label: "QR Code", icon: "fas fa-qrcode", path: "/qr-code" },
    { key: "profile", label: "Profile", icon: "fas fa-user", path: "/profile" },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
      <div className="flex justify-around">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setLocation(tab.path)}
            className={`flex flex-col items-center py-2 px-4 ${
              activeTab === tab.key ? "text-primary" : "text-gray-400"
            }`}
            data-testid={`button-nav-${tab.key}`}
          >
            <i className={`${tab.icon} text-xl mb-1`}></i>
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
