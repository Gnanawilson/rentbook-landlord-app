import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { openWhatsAppReminder } from '../data';
import { useStore } from '../store';
import { colors } from '../theme';
import {
  amountPending,
  currentMonthKey,
  currentMonthLabel,
  formatINR,
  paymentFor,
  tenantStatus,
} from '../types';
import { Card, Header, PrimaryButton, Screen, TenantRow } from '../ui';

export default function DashboardScreen() {
  const { data } = useStore();
  const monthKey = currentMonthKey();

  // Monthly summary: total collected and total still pending.
  let collected = 0;
  let pending = 0;
  for (const tenant of data.tenants) {
    const payment = paymentFor(data.payments, tenant.id, monthKey);
    collected += payment?.amountPaid ?? 0;
    pending += amountPending(tenant, payment);
  }
  const total = collected + pending;
  const progress = total > 0 ? collected / total : 0;

  const needsAttention = data.tenants.filter((tenant) => {
    const status = tenantStatus(tenant, paymentFor(data.payments, tenant.id, monthKey));
    return status === 'OVERDUE' || status === 'PARTIAL';
  });

  // Most recent payment this month, for the "Rent receipt" quick action.
  const latestPayment = [...data.payments]
    .filter((p) => p.monthKey === monthKey && p.amountPaid > 0)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

  return (
    <Screen>
      <Header
        title="RentBook"
        subtitle={`${currentMonthLabel()} • ${data.profile.propertyName || 'My property'}`}
      />

      <Card>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryLabel}>Collected this month</Text>
            <Text style={styles.collected}>{formatINR(collected)}</Text>
          </View>
          <View style={styles.pendingBox}>
            <Text style={styles.summaryLabel}>Pending</Text>
            <Text style={styles.pending}>{formatINR(pending)}</Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      </Card>

      {data.isDemo ? (
        <Text style={styles.demoNote}>
          Demo data is shown so you can try every screen. Clear it anytime in
          Settings → Clear demo data.
        </Text>
      ) : null}

      <Text style={styles.sectionTitle}>Needs attention</Text>
      {needsAttention.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>
            All rent collected for this month. Well done!
          </Text>
        </Card>
      ) : (
        needsAttention.map((tenant) => {
          const payment = paymentFor(data.payments, tenant.id, monthKey);
          const due = amountPending(tenant, payment);
          return (
            <TenantRow
              key={tenant.id}
              tenant={tenant}
              status={tenantStatus(tenant, payment)}
              pending={due}
              onPress={() => router.push(`/collect/${tenant.id}`)}
              onRemind={() =>
                openWhatsAppReminder(
                  tenant,
                  due,
                  data.profile.landlordName,
                  data.profile.propertyName,
                )
              }
            />
          );
        })
      )}

      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <PrimaryButton label="+  Add tenant" onPress={() => router.push('/add')} />
        </View>
        <View style={styles.actionButton}>
          <PrimaryButton
            label="Rent receipt"
            color={colors.primaryDark}
            onPress={() =>
              latestPayment
                ? router.push(`/receipt/${latestPayment.tenantId}`)
                : router.push('/tenants')
            }
          />
        </View>
      </View>

      <Text style={styles.footerNote}>Works offline • No account needed</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: colors.muted, fontSize: 14 },
  collected: { fontSize: 34, fontWeight: '800', color: colors.ink },
  pendingBox: { alignItems: 'flex-end' },
  pending: { fontSize: 24, fontWeight: '800', color: colors.red },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  progressFill: { height: 10, borderRadius: 5, backgroundColor: colors.green },
  demoNote: { color: colors.amber, fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 19, fontWeight: '700', color: colors.ink, marginTop: 6 },
  emptyText: { color: colors.muted, fontSize: 15 },
  actions: { flexDirection: 'row', gap: 12 },
  actionButton: { flex: 1 },
  footerNote: { textAlign: 'center', color: colors.muted, fontSize: 13 },
});
