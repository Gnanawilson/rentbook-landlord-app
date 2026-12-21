import React, { createContext, useContext, useEffect, useState } from 'react';

import { demoData, emptyData, loadData, saveData } from './data';
import { AppData, LandlordProfile, Payment, Tenant } from './types';

// One simple store for the whole app: load from AsyncStorage once,
// keep data in React state, and save after every change.

interface Store {
  data: AppData;
  ready: boolean;
  addTenant: (tenant: Tenant) => void;
  savePayment: (payment: Payment) => void;
  updateProfile: (profile: LandlordProfile) => void;
  resetDemo: () => void;
  clearAll: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(demoData());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadData().then((loaded) => {
      setData(loaded);
      setReady(true);
    });
  }, []);

  // Helper: update state and persist the same value to AsyncStorage.
  const update = (next: AppData) => {
    setData(next);
    saveData(next).catch(() => {
      // Saving is best-effort in this MVP slice; UI state is already updated.
    });
  };

  const store: Store = {
    data,
    ready,
    addTenant: (tenant) =>
      update({ ...data, tenants: [...data.tenants, tenant] }),
    savePayment: (payment) => {
      const exists = data.payments.some((p) => p.id === payment.id);
      const payments = exists
        ? data.payments.map((p) => (p.id === payment.id ? payment : p))
        : [...data.payments, payment];
      update({ ...data, payments });
    },
    updateProfile: (profile) => update({ ...data, profile }),
    resetDemo: () => update(demoData()),
    clearAll: () => update(emptyData()),
  };

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
