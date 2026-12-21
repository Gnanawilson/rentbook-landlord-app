import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { useStore } from '../store';
import { colors } from '../theme';
import { Card, Field, Header, PrimaryButton, Screen } from '../ui';

// Free plan allows up to 3 real tenants (demo tenants do not count).
const FREE_TENANT_LIMIT = 3;

export default function AddTenantScreen() {
  const { data, addTenant } = useStore();
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [rent, setRent] = useState('');
  const [dueDay, setDueDay] = useState('5');
  const [phone, setPhone] = useState('');

  const realTenantCount = data.tenants.filter((t) => !t.isDemo).length;
  const limitReached = realTenantCount >= FREE_TENANT_LIMIT;

  const save = () => {
    const rentValue = Number(rent);
    const dueDayValue = Number(dueDay);
    if (!name.trim() || !room.trim() || !(rentValue > 0)) {
      Alert.alert('Missing details', 'Please enter tenant name, room and monthly rent.');
      return;
    }
    if (!(dueDayValue >= 1 && dueDayValue <= 28)) {
      Alert.alert('Due day', 'Due day must be between 1 and 28.');
      return;
    }
    addTenant({
      id: `t${Date.now()}`,
      name: name.trim(),
      room: room.trim(),
      monthlyRent: rentValue,
      dueDay: dueDayValue,
      phone: phone.trim(),
    });
    setName('');
    setRoom('');
    setRent('');
    setPhone('');
    router.push('/tenants');
  };

  return (
    <Screen>
      <Header title="Add tenant" subtitle="Saved on this phone only" />
      {limitReached ? (
        <Card>
          <Text style={styles.limitTitle}>Free plan limit reached</Text>
          <Text style={styles.limitText}>
            The free plan includes up to {FREE_TENANT_LIMIT} tenants. Premium
            (unlimited tenants) is planned at ₹99/month — see the Premium tab.
          </Text>
          <PrimaryButton label="See Premium" onPress={() => router.push('/premium')} />
        </Card>
      ) : (
        <>
          <Field label="Tenant name" value={name} onChangeText={setName} placeholder="e.g. Arun Kumar" />
          <Field label="Room / flat" value={room} onChangeText={setRoom} placeholder="e.g. 101" />
          <Field label="Monthly rent (₹)" value={rent} onChangeText={setRent} placeholder="e.g. 8500" keyboardType="numeric" />
          <Field label="Due day of month (1–28)" value={dueDay} onChangeText={setDueDay} keyboardType="numeric" />
          <Field label="Phone (for WhatsApp reminder)" value={phone} onChangeText={setPhone} placeholder="e.g. 98765 43210" keyboardType="phone-pad" />
          <PrimaryButton label="Save tenant" onPress={save} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  limitTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  limitText: { fontSize: 15, color: colors.muted, lineHeight: 22 },
});
