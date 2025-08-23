import { ReactNode } from "react";

interface MobileContainerProps {
  children: ReactNode;
}

export default function MobileContainer({ children }: MobileContainerProps) {
  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-lg relative">
      {children}
    </div>
  );
}
