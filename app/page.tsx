"use client";

import { useState } from "react";
import { menuData } from "@/data/menu";
import { MenuItem } from "@/types";
import ModeSelection from "@/components/ModeSelection";
import TouchOrderPage from "@/components/TouchOrderPage";
import VoiceOrderPageV2 from "@/components/VoiceOrderPageV2";

type Mode = "selection" | "touch" | "voice";

export default function Home() {
  const [mode, setMode] = useState<Mode>("selection");
  const [cartItems, setCartItems] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);

  const handleSelectMode = (selectedMode: "touch" | "voice") => {
    setMode(selectedMode);
  };

  const handleBack = () => {
    setMode("selection");
    setCartItems([]);
  };

  const handleAddToCart = (menu: MenuItem, quantity: number = 1) => {
    console.log("🛒 [page.tsx handleAddToCart] 호출됨:", menu.name, "수량:", quantity);
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.menuItem.id === menu.id);
      if (existingItem) {
        const updated = prev.map((item) =>
          item.menuItem.id === menu.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
        console.log("✅ [page.tsx handleAddToCart] 기존 항목 수량 업데이트:", updated);
        return updated;
      }
      const newCart = [...prev, { menuItem: menu, quantity }];
      console.log("✅ [page.tsx handleAddToCart] 새 항목 추가:", newCart);
      return newCart;
    });
  };

  const handleUpdateQuantity = (menuId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(menuId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.menuItem.id === menuId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (menuId: number) => {
    setCartItems((prev) => prev.filter((item) => item.menuItem.id !== menuId));
  };

  if (mode === "selection") {
    return <ModeSelection onSelectMode={handleSelectMode} />;
  }

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0
  );

  if (mode === "touch") {
    return (
      <TouchOrderPage
        menus={menuData}
        onBack={handleBack}
        cartItems={cartItems}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />
    );
  }

  if (mode === "voice") {
    return (
      <VoiceOrderPageV2
        menus={menuData}
        onAddToCart={handleAddToCart}
        onBack={handleBack}
        cartItems={cartItems}
        totalPrice={totalPrice}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />
    );
  }

  return null;
}
