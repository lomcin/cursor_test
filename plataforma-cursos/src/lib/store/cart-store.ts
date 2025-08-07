'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  thumbnail?: string;
  instructor: string;
  level: string;
  durationMinutes: number;
  category: string;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  toggleCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  getDiscount: () => number;
  applyCoupon: (code: string) => Promise<boolean>;
  couponCode: string | null;
  couponDiscount: number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      couponCode: null,
      couponDiscount: 0,

      addItem: (item: CartItem) => {
        const items = get().items;
        const existingItem = items.find(i => i.id === item.id);
        
        if (!existingItem) {
          set({ items: [...items, item] });
        }
      },

      removeItem: (id: string) => {
        set({ items: get().items.filter(item => item.id !== id) });
      },

      clearCart: () => {
        set({ items: [], couponCode: null, couponDiscount: 0 });
      },

      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      getTotalPrice: () => {
        const items = get().items;
        const subtotal = items.reduce((total, item) => total + item.price, 0);
        const discount = get().getDiscount();
        return Math.max(0, subtotal - discount);
      },

      getTotalItems: () => {
        return get().items.length;
      },

      getDiscount: () => {
        const items = get().items;
        const subtotal = items.reduce((total, item) => total + item.price, 0);
        return (subtotal * get().couponDiscount) / 100;
      },

      applyCoupon: async (code: string) => {
        // Mock coupon validation
        const validCoupons: Record<string, number> = {
          'WELCOME10': 10,
          'STUDENT20': 20,
          'SAVE15': 15,
          'BLACKFRIDAY': 30,
          'NEWUSER': 25,
        };

        if (validCoupons[code.toUpperCase()]) {
          set({ 
            couponCode: code.toUpperCase(), 
            couponDiscount: validCoupons[code.toUpperCase()] 
          });
          return true;
        }

        return false;
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        couponDiscount: state.couponDiscount,
      }),
    }
  )
);
