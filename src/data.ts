import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';

import {
  AppData,
  Tenant,
  currentMonthKey,
  currentMonthLabel,
  formatINR,
} from './types';

// All app data lives in one AsyncStorage key on the phone.
// (Future work: move to SQLite with expo-sqlite when data grows.)
const STORAGE_KEY = 'rentbook.data.v1';

/**
 * Demo data matching the approved design prototype, so the app can be
 * shown in academics/viva immediately. Phone numbers and PAN are samples.
 * Payments are seeded for the current month so the dashboard always works.
 */
export function demoData(): AppData {
  const monthKey = currentMonthKey();
  const now = new Date().toISOString();
  return {
    isDemo: true,
    profile: {
      landlordName: 'R. Murugan',
      propertyName: 'Sri Lakshmi Apartments',
      propertyAddress: 'Coimbatore – 641035',
      pan: 'ABCDE1234F', // sample PAN for demo receipt only
    },
    tenants: [
      { id: 't1', name: 'Arun Kumar', room: '101', monthlyRent: 8500, dueDay: 5, phone: '9876500001', isDemo: true },
      { id: 't2', name: 'Priya Sharma', room: '102', monthlyRent: 9000, dueDay: 5, phone: '9876500002', isDemo: true },
      { id: 't3', name: 'Mohammed Rizwan', room: '103', monthlyRent: 7500, dueDay: 5, phone: '9876500003', isDemo: true },
      { id: 't4', name: 'Kavitha R', room: '201', monthlyRent: 10000, dueDay: 5, phone: '9876500004', isDemo: true },
    ],
    payments: [
      {
        id: 'p1', tenantId: 't1', monthKey,
        rentDue: 8500, electricity: 640, maintenance: 500, water: 0,
        amountPaid: 9640, mode: 'UPI', upiRef: '428190327715', updatedAt: now,
      },
      {
        id: 'p2', tenantId: 't2', monthKey,
        rentDue: 9000, electricity: 0, maintenance: 0, water: 0,
        amountPaid: 5000, mode: 'UPI', upiRef: '', updatedAt: now,
      },
      // Mohammed Rizwan (t3) has no payment record -> overdue / due.
      {
        id: 'p4', tenantId: 't4', monthKey,
        rentDue: 10000, electricity: 0, maintenance: 0, water: 0,
        amountPaid: 10000, mode: 'Cash', upiRef: '', updatedAt: now,
      },
    ],
  };
}

/** Empty starting point after the user clears demo data. */
export function emptyData(): AppData {
  return {
    isDemo: false,
    profile: { landlordName: '', propertyName: '', propertyAddress: '', pan: '' },
    tenants: [],
    payments: [],
  };
}

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppData;
  } catch {
    // If stored data is unreadable, fall back to demo data instead of crashing.
  }
  return demoData();
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Open WhatsApp with a polite pre-filled rent reminder.
 * Uses a wa.me deep link — no WhatsApp API cost, message goes from
 * the landlord's own WhatsApp account.
 */
export async function openWhatsAppReminder(
  tenant: Tenant,
  pendingAmount: number,
  landlordName: string,
  propertyName: string,
): Promise<void> {
  const firstName = tenant.name.split(' ')[0];
  const message =
    `Vanakkam ${firstName} sir/madam,\n\n` +
    `${currentMonthLabel()} rent ${formatINR(pendingAmount)} for Room ${tenant.room} ` +
    `is pending (due date ${tenant.dueDay} ${currentMonthLabel().split(' ')[0]}).\n\n` +
    `Please pay by UPI or cash when possible. ` +
    `Receipt will be sent immediately after payment.\n\n` +
    `— ${landlordName || 'Landlord'}, ${propertyName || 'RentBook'}`;
  const digits = tenant.phone.replace(/\D/g, '');
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  const url = withCountry
    ? `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
  await Linking.openURL(url);
}
