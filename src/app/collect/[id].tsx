import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { openWhatsAppReminder } from '../../data';
import { useStore } from '../../store';
import { colors } from '../../theme';
import {
  PaymentMode,
  amountPending,
  currentMonthKey,
  currentMonthLabel,
  formatINR,
  paymentFor,
  paymentTotal,
  tenantStatus,
} from '../../types';
import { Card, Field, Header, PrimaryButton, Screen, StatusChip } from '../../ui';

const MODES: PaymentMode[] = ['UPI', 'Cash', 'Bank'];

function toNumber(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(value) ? value : 0;
}

export default function CollectRentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, savePayment } = useStore();
  const monthKey = currentMonthKey();
  const tenant = data.tenants.find((t) => t.id === id);
  const payment = tenant ? paymentFor(data.payments, tenant.id, monthKey) : undefined;

  // Charges being added now. Rent is already recorded once a payment exists,
  // so for a partial payment the rent field stays 0 and only the balance is due.
  const [rent, setRent] = useState(payment ? '0' : String(tenant?.monthlyRent ?? ''));
  const [electricity, setElectricity] = useState('0');
  const [maintenance, setMaintenance] = useState('0');
  const [water, setWater] = useState('0');
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [upiRef, setUpiRef] = useState('');
  const [received, setReceived] = useState('');

  if (!tenant) {
    return (
      <Screen>
        <Header title="Collect rent" />
        <Card>
          <Text style={styles.muted}>Tenant not found.</Text>
        </Card>
      </Screen>
    );
  }

  const status = tenantStatus(tenant, payment);
  const alreadyPaid = payment?.amountPaid ?? 0;
  const balanceDue = amountPending(tenant, payment);
  const newCharges =
    toNumber(rent) + toNumber(electricity) + toNumber(maintenance) + toNumber(water);
  // For a first payment, rent field is the rent; balanceDue already equals rent,
  // so total to collect = balance + extra charges beyond rent.
  const totalToCollect = payment
    ? balanceDue + newCharges
    : toNumber(rent) + toNumber(electricity) + toNumber(maintenance) + toNumber(water);
  const receivedValue = received === '' ? totalToCollect : toNumber(received);

  const markPaid = () => {
    if (!(receivedValue > 0)) {
      Alert.alert('Amount received', 'Please enter an amount greater than ₹0.');
      return;
    }
    savePayment({
      id: payment?.id ?? `p${Date.now()}`,
      tenantId: tenant.id,
      monthKey,
      rentDue: (payment?.rentDue ?? 0) + toNumber(rent),
      electricity: (payment?.electricity ?? 0) + toNumber(electricity),
      maintenance: (payment?.maintenance ?? 0) + toNumber(maintenance),
      water: (payment?.water ?? 0) + toNumber(water),
      amountPaid: alreadyPaid + receivedValue,
      mode,
      upiRef: mode === 'UPI' ? upiRef.trim() : '',
      updatedAt: new Date().toISOString(),
    });
    router.push(`/receipt/${tenant.id}`);
  };

  return (
    <Screen>
      <Header
        title="Collect rent"
        subtitle={`${tenant.name} • Room ${tenant.room} • ${currentMonthLabel()}`}
      />
      <View style={styles.statusRow}>
        <Text style={styles.muted}>
          {payment
            ? `Recorded total ${formatINR(paymentTotal(payment))} • paid ${formatINR(alreadyPaid)}`
            : `Monthly rent ${formatINR(tenant.monthlyRent)} • due day ${tenant.dueDay}`}
        </Text>
        <StatusChip status={status} />
      </View>

      {status === 'PAID' ? (
        <>
          <Card>
            <Text style={styles.paidTitle}>Rent fully paid for this month</Text>
            <Text style={styles.muted}>
              {formatINR(alreadyPaid)} received
              {payment ? ` by ${payment.mode}` : ''}. Receipt is ready to share.
            </Text>
          </Card>
          <PrimaryButton
            label="View / share receipt"
            onPress={() => router.push(`/receipt/${tenant.id}`)}
          />
        </>
      ) : (
        <>
          <Field label="Rent (₹)" value={rent} onChangeText={setRent} keyboardType="numeric" />
          <Field label="Electricity charges (₹)" value={electricity} onChangeText={setElectricity} keyboardType="numeric" />
          <Field label="Maintenance (₹)" value={maintenance} onChangeText={setMaintenance} keyboardType="numeric" />
          <Field label="Water charges (₹)" value={water} onChangeText={setWater} keyboardType="numeric" />

          <Card>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total to collect</Text>
              <Text style={styles.totalValue}>{formatINR(totalToCollect)}</Text>
            </View>
            <Text style={styles.muted}>
              Enter a smaller amount below for a partial payment.
            </Text>
          </Card>

          <Field
            label="Amount received (₹)"
            value={received}
            onChangeText={setReceived}
            placeholder={String(totalToCollect)}
            keyboardType="numeric"
          />

          <Text style={styles.fieldLabel}>Payment mode</Text>
          <View style={styles.modeRow}>
            {MODES.map((option) => (
              <Pressable
                key={option}
                onPress={() => setMode(option)}
                style={[styles.modeChip, mode === option && styles.modeChipActive]}>
                <Text
                  style={[
                    styles.modeChipText,
                    mode === option && styles.modeChipTextActive,
                  ]}>
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'UPI' ? (
            <Field
              label="UPI reference (optional)"
              value={upiRef}
              onChangeText={setUpiRef}
              placeholder="e.g. 428190327715"
              keyboardType="numeric"
            />
          ) : null}

          <PrimaryButton
            label={`Mark ${formatINR(receivedValue)} as paid`}
            color={colors.green}
            onPress={markPaid}
          />
          <PrimaryButton
            label="Send WhatsApp reminder"
            color={colors.whatsapp}
            onPress={() =>
              openWhatsAppReminder(
                tenant,
                totalToCollect,
                data.profile.landlordName,
                data.profile.propertyName,
              )
            }
          />
          <Text style={styles.footerNote}>
            Receipt will be ready to share after marking paid.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  muted: { color: colors.muted, fontSize: 14, flexShrink: 1 },
  paidTitle: { fontSize: 17, fontWeight: '700', color: colors.green },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: '700', color: colors.ink },
  totalValue: { fontSize: 24, fontWeight: '800', color: colors.primary },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeChip: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  modeChipText: { fontSize: 15, fontWeight: '700', color: colors.ink },
  modeChipTextActive: { color: colors.white },
  footerNote: { textAlign: 'center', color: colors.muted, fontSize: 13 },
});
