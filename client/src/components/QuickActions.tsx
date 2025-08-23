import { useLocation } from "wouter";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const actions = [
    {
      label: "Send Money",
      icon: "fas fa-paper-plane",
      color: "secondary",
      path: "/send-money",
    },
    {
      label: "Recharge",
      icon: "fas fa-mobile-alt",
      color: "accent",
      path: "/recharge",
    },
    {
      label: "Bill Pay",
      icon: "fas fa-file-invoice",
      color: "purple-500",
      path: "/bill-payment",
    },
    {
      label: "Scan & Pay",
      icon: "fas fa-qrcode",
      color: "primary",
      path: "/qr-code",
    },
    {
      label: "Add Money",
      icon: "fas fa-plus-circle",
      color: "green-500",
      path: "/add-money",
    },
    {
      label: "Chat Support",
      icon: "fas fa-comments",
      color: "blue-500",
      path: "/chat",
    },
    {
      label: "Offers",
      icon: "fas fa-gift",
      color: "red-500",
      path: "/offers",
    },
    {
      label: "History",
      icon: "fas fa-history",
      color: "gray-500",
      path: "/history",
    },
  ];

  return (
    <div className="px-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => setLocation(action.path)}
            className="flex flex-col items-center p-3 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            data-testid={`button-quick-${action.label.toLowerCase().replace(" ", "-")}`}
          >
            <div className={`w-10 h-10 bg-${action.color} bg-opacity-10 rounded-full flex items-center justify-center mb-2`}>
              <i className={`${action.icon} text-${action.color} text-sm`}></i>
            </div>
            <span className="text-xs font-medium text-gray-700 text-center leading-tight">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
