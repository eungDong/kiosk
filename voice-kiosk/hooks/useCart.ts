import { create } from 'zustand';
import { CartItem, MenuItem, OrderType, PaymentMethod } from '@/types';

interface CartStore {
  items: CartItem[];
  orderType: OrderType | null;
  paymentMethod: PaymentMethod | null;

  // Actions
  setOrderType: (type: OrderType) => void;
  addItem: (menuItem: MenuItem, quantity: number) => void;
  removeItem: (menuItemName: string) => void;
  decreaseItem: (menuItemName: string, quantity: number) => void;
  updateQuantity: (menuItemName: string, quantity: number) => void;
  clearCart: () => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  getTotalAmount: () => number;
  getTotalItems: () => number;
}

export const useCart = create<CartStore>((set, get) => ({
  items: [],
  orderType: null,
  paymentMethod: null,

  setOrderType: (type) => set({ orderType: type }),

  addItem: (menuItem, quantity) =>
    set((state) => {
      const existingItem = state.items.find((item) => item.menuItem.name === menuItem.name);

      if (existingItem) {
        // 이미 존재하는 아이템이면 수량 증가
        return {
          items: state.items.map((item) =>
            item.menuItem.name === menuItem.name
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      } else {
        // 새로운 아이템 추가
        return {
          items: [...state.items, { menuItem, quantity }],
        };
      }
    }),

  removeItem: (menuItemName) =>
    set((state) => ({
      items: state.items.filter((item) => item.menuItem.name !== menuItemName),
    })),

  decreaseItem: (menuItemName, quantity) =>
    set((state) => {
      const existingItem = state.items.find((item) => item.menuItem.name === menuItemName);

      if (!existingItem) {
        return state; // 아이템이 없으면 변경 없음
      }

      const newQuantity = existingItem.quantity - quantity;

      if (newQuantity <= 0) {
        // 수량이 0 이하가 되면 아이템 삭제
        return {
          items: state.items.filter((item) => item.menuItem.name !== menuItemName),
        };
      } else {
        // 수량 감소
        return {
          items: state.items.map((item) =>
            item.menuItem.name === menuItemName ? { ...item, quantity: newQuantity } : item
          ),
        };
      }
    }),

  updateQuantity: (menuItemName, quantity) =>
    set((state) => ({
      items:
        quantity <= 0
          ? state.items.filter((item) => item.menuItem.name !== menuItemName)
          : state.items.map((item) =>
              item.menuItem.name === menuItemName ? { ...item, quantity } : item
            ),
    })),

  clearCart: () => set({ items: [], orderType: null, paymentMethod: null }),

  setPaymentMethod: (method) => set({ paymentMethod: method }),

  getTotalAmount: () => {
    const state = get();
    return state.items.reduce((total, item) => total + (item.menuItem.price || 0) * item.quantity, 0);
  },

  getTotalItems: () => {
    const state = get();
    return state.items.reduce((total, item) => total + item.quantity, 0);
  },
}));
