import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { openWhatsAppReminder } from '../data';
import { useStore } from '../store';
import { colors } from '../theme';
import {
  amountPending,
  currentMonthKey,
  paymentFor,
  tenantStatus,
} from '../types';
import { Card, Header, PrimaryButton, Screen, TenantRow } from '../ui';

export default function TenantsScreen() {
  const { data } = useStore();
  const [search, setSearch] = useState('');
  const monthKey = currentMonthKey();

  const visible = data.tenants.filter((tenant) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      tenant.name.toLowerCase().includes(query) ||
      tenant.room.toLowerCase().includes(query)
    );
  });

  return (
    <Screen>
      <Header
        title="Tenants"
        subtitle={`${data.profile.propertyName || 'My property'} • ${data.tenants.length} rooms`}
      />
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Search tenant or room…"
        placeholderTextColor={colors.muted}
      />
      {visible.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>
            {data.tenants.length === 0
              ? 'No tenants yet. Tap Add to create your first tenant.'
              : 'No tenant matches your search.'}
          </Text>
        </Card>
      ) : (
        visible.map((tenant) => {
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
      <PrimaryButton label="+  Add new tenant" onPress={() => router.push('/add')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.ink,
  },
  emptyText: { color: colors.muted, fontSize: 15 },
});
