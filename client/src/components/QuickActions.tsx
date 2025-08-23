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
  ];

  return (
    <div className="px-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => setLocation(action.path)}
            className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            data-testid={`button-quick-${action.label.toLowerCase().replace(" ", "-")}`}
          >
            <div className={`w-12 h-12 bg-${action.color} bg-opacity-10 rounded-full flex items-center justify-center mb-2`}>
              <i className={`${action.icon} text-${action.color} text-xl`}></i>
            </div>
            <span className="text-xs font-medium text-gray-700">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
