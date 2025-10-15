"use client";

import { CartItem } from "@/types";

interface CartPanelProps {
  cartItems: CartItem[];
  onUpdateQuantity: (menuId: number, quantity: number) => void;
  onRemoveItem: (menuId: number) => void;
  onCheckout: () => void;
}

export default function CartPanel({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartPanelProps) {
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0
  );

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 h-full flex flex-col">
      <h2 className="text-3xl font-bold mb-6 text-gray-900">장바구니</h2>

      <div className="flex-1 overflow-y-auto mb-6">
        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="text-6xl mb-4">🛒</div>
            <p className="text-xl">장바구니가 비어있습니다</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.menuItem.id}
                className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">
                      {item.menuItem.name}
                    </h3>
                    <p className="text-lg text-gray-600">
                      {item.menuItem.price.toLocaleString()}원
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.menuItem.id)}
                    className="text-red-500 hover:text-red-700 text-2xl font-bold ml-2"
                    aria-label="삭제"
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        onUpdateQuantity(item.menuItem.id, item.quantity - 1)
                      }
                      className="w-10 h-10 bg-gray-300 hover:bg-gray-400 rounded-lg text-xl font-bold"
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="text-xl font-bold w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        onUpdateQuantity(item.menuItem.id, item.quantity + 1)
                      }
                      className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xl font-bold"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-xl font-bold text-blue-600">
                    {(item.menuItem.price * item.quantity).toLocaleString()}원
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t-2 border-gray-200 pt-6 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-gray-900">총 금액</span>
          <span className="text-3xl font-bold text-blue-600">
            {totalPrice.toLocaleString()}원
          </span>
        </div>

        <button
          onClick={onCheckout}
          disabled={cartItems.length === 0}
          className={`
            w-full py-5 rounded-xl text-xl font-bold transition-colors
            ${
              cartItems.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }
          `}
        >
          결제하기
        </button>
      </div>
    </div>
  );
}
