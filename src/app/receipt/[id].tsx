import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../../store';
import { colors } from '../../theme';
import {
  currentMonthKey,
  currentMonthLabel,
  formatINR,
  paymentFor,
  paymentTotal,
} from '../../types';
import { Card, Header, PrimaryButton, Screen } from '../../ui';

export default function ReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useStore();
  const monthKey = currentMonthKey();
  const tenant = data.tenants.find((t) => t.id === id);
  const payment = tenant ? paymentFor(data.payments, tenant.id, monthKey) : undefined;
  const profile = data.profile;

  if (!tenant || !payment) {
    return (
      <Screen>
        <Header title="Rent receipt" subtitle="Ready for HRA proof" />
        <Card>
          <Text style={styles.muted}>
            No payment recorded for this tenant this month yet. Collect rent
            first, then the receipt will appear here.
          </Text>
        </Card>
      </Screen>
    );
  }

  const charges = payment.electricity + payment.maintenance + payment.water;
  const receiptNo = `RB-${monthKey.replace('-', '')}-${tenant.room}`;
  const receiptDate = new Date(payment.updatedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Plain-text receipt shared through the native share sheet / WhatsApp.
  // (PDF generation is planned for the next slice.)
  const receiptText =
    `RENT RECEIPT\n` +
    `Receipt No: ${receiptNo} • ${receiptDate}\n\n` +
    `Received from: ${tenant.name}\n` +
    `Property: Room ${tenant.room}, ${profile.propertyName}, ${profile.propertyAddress}\n` +
    `For the month: ${currentMonthLabel()}\n` +
    `Rent: ${formatINR(payment.rentDue)}\n` +
    `Electricity + Maintenance + Water: ${formatINR(charges)}\n` +
    `Total received: ${formatINR(payment.amountPaid)} of ${formatINR(paymentTotal(payment))}\n` +
    `Payment mode: ${payment.mode}` +
    (payment.upiRef ? ` (Ref: ${payment.upiRef})` : '') +
    `\nLandlord: ${profile.landlordName}` +
    (profile.pan ? `\nLandlord PAN: ${profile.pan}` : '');

  const shareReceipt = async () => {
    await Share.share({ message: receiptText, title: 'Rent receipt' });
  };

  const shareOnWhatsApp = async () => {
    const digits = tenant.phone.replace(/\D/g, '');
    const withCountry = digits.length === 10 ? `91${digits}` : digits;
    const url = withCountry
      ? `https://wa.me/${withCountry}?text=${encodeURIComponent(receiptText)}`
      : `https://wa.me/?text=${encodeURIComponent(receiptText)}`;
    await Linking.openURL(url);
  };

  const rows: Array<[string, string, boolean?]> = [
    ['Received from', tenant.name, true],
    ['Property', `Room ${tenant.room}, ${profile.propertyName},\n${profile.propertyAddress}`],
    ['For the month', currentMonthLabel()],
    ['Rent', formatINR(payment.rentDue)],
    ['Electricity + Maintenance + Water', formatINR(charges)],
    ['Total received', `${formatINR(payment.amountPaid)} of ${formatINR(paymentTotal(payment))}`, true],
    ['Payment mode', payment.upiRef ? `${payment.mode} (Ref: ${payment.upiRef})` : payment.mode],
    ['Landlord', profile.landlordName || '—'],
    ['Landlord PAN', profile.pan ? `${profile.pan} (optional)` : 'Not added'],
  ];

  return (
    <Screen>
      <Header title="Rent receipt" subtitle="Ready for HRA proof" />
      <Card>
        <Text style={styles.receiptTitle}>RENT RECEIPT</Text>
        <Text style={styles.receiptMeta}>
          Receipt No: {receiptNo} • {receiptDate}
        </Text>
        <View style={styles.divider} />
        {rows.map(([label, value, bold]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={[styles.rowValue, bold && styles.rowValueBold]}>{value}</Text>
          </View>
        ))}
      </Card>
      <PrimaryButton
        label="Share on WhatsApp"
        color={colors.whatsapp}
        onPress={shareOnWhatsApp}
      />
      <PrimaryButton label="Share receipt (other apps)" onPress={shareReceipt} />
      <Text style={styles.footerNote}>
        PDF receipt export is planned for the next version.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  muted: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  receiptTitle: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: 1,
  },
  receiptMeta: { textAlign: 'center', color: colors.muted, fontSize: 13 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 6 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 5,
  },
  rowLabel: { color: colors.muted, fontSize: 14, flexShrink: 1 },
  rowValue: { color: colors.ink, fontSize: 14, textAlign: 'right', flexShrink: 1 },
  rowValueBold: { fontWeight: '800', color: colors.primary },
  footerNote: { textAlign: 'center', color: colors.muted, fontSize: 13 },
});
