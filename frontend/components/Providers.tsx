"use client";

import { CartProvider } from "@/context/CartContext";
import { SidebarProvider } from "@/context/SidebarContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <CartProvider>{children}</CartProvider>
    </SidebarProvider>
  );
}
