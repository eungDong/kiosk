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

  const handleAddToCart = (menu: MenuItem) => {
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.menuItem.id === menu.id);
      if (existingItem) {
        return prev.map((item) =>
          item.menuItem.id === menu.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { menuItem: menu, quantity: 1 }];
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

  if (mode === "touch") {
    return <TouchOrderPage menus={menuData} onBack={handleBack} />;
  }

  if (mode === "voice") {
    const totalPrice = cartItems.reduce(
      (sum, item) => sum + item.menuItem.price * item.quantity,
      0
    );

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
