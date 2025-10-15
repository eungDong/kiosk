"use client";

import { MenuItem } from "@/types";
import MenuCard from "./MenuCard";

interface MenuGridProps {
  menus: MenuItem[];
  onAddToCart?: (menu: MenuItem) => void;
  onClick?: (menu: MenuItem) => void;
  highlightedMenuIds?: number[];
}

export default function MenuGrid({ menus, onAddToCart, onClick, highlightedMenuIds = [] }: MenuGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
      {menus.map((menu) => (
        <MenuCard
          key={menu.id}
          menu={menu}
          onAddToCart={onAddToCart}
          onClick={onClick}
          isHighlighted={highlightedMenuIds.includes(menu.id)}
        />
      ))}
    </div>
  );
}
