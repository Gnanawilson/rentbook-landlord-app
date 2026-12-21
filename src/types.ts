// Core data types for RentBook.
// Everything is stored on the phone only (offline-first). No server, no account.

export type PaymentMode = 'UPI' | 'Cash' | 'Bank';

export interface Tenant {
  id: string;
  name: string;
  room: string;
  monthlyRent: number;
  dueDay: number; // day of the month rent is due, e.g. 5
  phone: string;
  isDemo?: boolean; // sample data does not count towards the free-plan limit
}

export interface Payment {
  id: string;
  tenantId: string;
  monthKey: string; // e.g. "2026-12"
  rentDue: number;
  electricity: number;
  maintenance: number;
  water: number;
  amountPaid: number; // can be less than the total -> partial payment
  mode: PaymentMode;
  upiRef: string;
  updatedAt: string; // ISO date string
}

export interface LandlordProfile {
  landlordName: string;
  propertyName: string;
  propertyAddress: string;
  pan: string; // optional, stored only on this device, used on HRA receipts
}

export interface AppData {
  tenants: Tenant[];
  payments: Payment[];
  profile: LandlordProfile;
  isDemo: boolean;
}

export type TenantStatus = 'PAID' | 'PARTIAL' | 'OVERDUE' | 'DUE';

/** "2026-12" style key for the current month. */
export function currentMonthKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}

/** "December 2026" style label for the current month. */
export function currentMonthLabel(date = new Date()): string {
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

/** Format a number as Indian rupees, e.g. 9640 -> "₹9,640". */
export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

/** Total due for a payment record = rent + all charges. */
export function paymentTotal(payment: Payment): number {
  return payment.rentDue + payment.electricity + payment.maintenance + payment.water;
}

/** Find this month's payment record for a tenant, if any. */
export function paymentFor(
  payments: Payment[],
  tenantId: string,
  monthKey: string,
): Payment | undefined {
  return payments.find((p) => p.tenantId === tenantId && p.monthKey === monthKey);
}

/** Amount still to collect from a tenant this month. */
export function amountPending(tenant: Tenant, payment?: Payment): number {
  if (!payment) return tenant.monthlyRent;
  return Math.max(paymentTotal(payment) - payment.amountPaid, 0);
}

/**
 * Work out the status chip for a tenant this month:
 * PAID (full amount received), PARTIAL (some received),
 * OVERDUE (nothing received and due day passed), DUE (not yet due).
 */
export function tenantStatus(tenant: Tenant, payment?: Payment): TenantStatus {
  if (payment && payment.amountPaid >= paymentTotal(payment)) return 'PAID';
  if (payment && payment.amountPaid > 0) return 'PARTIAL';
  return new Date().getDate() > tenant.dueDay ? 'OVERDUE' : 'DUE';
}
