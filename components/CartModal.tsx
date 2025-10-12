"use client";

import { CartItem } from "@/types";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (menuId: number, quantity: number) => void;
  onRemoveItem: (menuId: number) => void;
  onCheckout: () => void;
}

export default function CartModal({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartModalProps) {
  if (!isOpen) return null;

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0
  );

  const handleCheckout = () => {
    onClose();
    onCheckout();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white flex justify-between items-center">
          <h2 className="text-4xl font-bold">장바구니</h2>
          <button
            onClick={onClose}
            className="text-4xl hover:bg-white hover:bg-opacity-20 w-12 h-12 flex items-center justify-center rounded-full transition-colors"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 py-12">
              <div className="text-9xl mb-6">🛒</div>
              <p className="text-3xl font-bold">장바구니가 비어있습니다</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.menuItem.id}
                  className="bg-gray-50 rounded-2xl p-6 border-2 border-gray-200"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {item.menuItem.name}
                      </h3>
                      <p className="text-xl text-gray-600">
                        {item.menuItem.price.toLocaleString()}원
                      </p>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.menuItem.id)}
                      className="text-red-500 hover:text-red-700 text-3xl font-bold ml-4 hover:bg-red-50 w-10 h-10 rounded-full flex items-center justify-center"
                      aria-label="삭제"
                    >
                      ×
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() =>
                          onUpdateQuantity(item.menuItem.id, item.quantity - 1)
                        }
                        className="w-12 h-12 bg-gray-300 hover:bg-gray-400 rounded-xl text-2xl font-bold"
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="text-2xl font-bold w-12 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          onUpdateQuantity(item.menuItem.id, item.quantity + 1)
                        }
                        className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-2xl font-bold"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">
                      {(item.menuItem.price * item.quantity).toLocaleString()}원
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t-2 border-gray-200 p-6 space-y-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <span className="text-3xl font-bold text-gray-900">총 금액</span>
            <span className="text-4xl font-bold text-blue-600">
              {totalPrice.toLocaleString()}원
            </span>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 font-bold py-5 rounded-2xl text-2xl transition-colors"
            >
              계속 쇼핑
            </button>
            <button
              onClick={handleCheckout}
              disabled={cartItems.length === 0}
              className={`
                flex-1 py-5 rounded-2xl text-2xl font-bold transition-colors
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
      </div>
    </div>
  );
}
