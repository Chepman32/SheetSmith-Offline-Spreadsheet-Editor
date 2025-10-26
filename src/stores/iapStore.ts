/**
 * IAP (In-App Purchase) store
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { IAPProduct } from '@/types';

interface IAPState {
  products: IAPProduct[];
  purchasedProducts: Set<string>;
  isPro: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  setProducts: (products: IAPProduct[]) => void;
  addPurchase: (productId: string) => void;
  removePurchase: (productId: string) => void;
  setIsPro: (isPro: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  restorePurchases: () => Promise<void>;
}

const defaultProducts: IAPProduct[] = [
  {
    id: 'pro_monthly',
    type: 'subscription',
    title: 'SheetSmith Pro (Monthly)',
    description: 'Unlock all pro features with monthly subscription',
    price: '$4.99',
    features: [
      'Unlimited rows',
      'Advanced pivot tables',
      'Advanced charts',
      'Conditional formatting',
      'Template library',
      'Priority support',
    ],
  },
  {
    id: 'pro_yearly',
    type: 'subscription',
    title: 'SheetSmith Pro (Yearly)',
    description: 'Save 40% with annual subscription',
    price: '$34.99',
    features: [
      'Unlimited rows',
      'Advanced pivot tables',
      'Advanced charts',
      'Conditional formatting',
      'Template library',
      'Priority support',
    ],
  },
  {
    id: 'pro_lifetime',
    type: 'non-consumable',
    title: 'SheetSmith Pro (Lifetime)',
    description: 'One-time purchase for lifetime access',
    price: '$99.99',
    features: [
      'Unlimited rows',
      'Advanced pivot tables',
      'Advanced charts',
      'Conditional formatting',
      'Template library',
      'Priority support',
      'All future updates',
    ],
  },
  {
    id: 'template_pack_business',
    type: 'non-consumable',
    title: 'Business Templates Pack',
    description: '20+ professional business templates',
    price: '$9.99',
    features: [
      'Financial statements',
      'Budget planners',
      'Invoice templates',
      'Project trackers',
      'Sales reports',
    ],
  },
];

export const useIAPStore = create<IAPState>()(
  immer((set, get) => ({
    products: defaultProducts,
    purchasedProducts: new Set<string>(),
    isPro: false,
    loading: false,
    error: null,

    setProducts: (products) =>
      set((state) => {
        state.products = products;
      }),

    addPurchase: (productId) =>
      set((state) => {
        state.purchasedProducts.add(productId);
        // Check if pro purchase
        if (
          productId === 'pro_monthly' ||
          productId === 'pro_yearly' ||
          productId === 'pro_lifetime'
        ) {
          state.isPro = true;
        }
      }),

    removePurchase: (productId) =>
      set((state) => {
        state.purchasedProducts.delete(productId);
        // Check if still pro
        const hasProPurchase =
          state.purchasedProducts.has('pro_monthly') ||
          state.purchasedProducts.has('pro_yearly') ||
          state.purchasedProducts.has('pro_lifetime');
        state.isPro = hasProPurchase;
      }),

    setIsPro: (isPro) =>
      set((state) => {
        state.isPro = isPro;
      }),

    setLoading: (loading) =>
      set((state) => {
        state.loading = loading;
      }),

    setError: (error) =>
      set((state) => {
        state.error = error;
      }),

    restorePurchases: async () => {
      set((state) => {
        state.loading = true;
        state.error = null;
      });

      try {
        // This will be implemented with react-native-iap
        // For now, just a placeholder
        console.log('Restoring purchases...');

        set((state) => {
          state.loading = false;
        });
      } catch (error) {
        set((state) => {
          state.loading = false;
          state.error = error instanceof Error ? error.message : 'Failed to restore purchases';
        });
      }
    },
  }))
);
