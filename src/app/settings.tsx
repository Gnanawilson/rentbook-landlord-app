import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { useStore } from '../store';
import { colors } from '../theme';
import { Card, Field, Header, PrimaryButton, Screen } from '../ui';

export default function SettingsScreen() {
  const { data, ready, updateProfile, resetDemo, clearAll } = useStore();
  const [landlordName, setLandlordName] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const [pan, setPan] = useState('');

  // Fill the form once stored data has loaded (and after demo reset/clear).
  useEffect(() => {
    if (!ready) return;
    setLandlordName(data.profile.landlordName);
    setPropertyName(data.profile.propertyName);
    setPropertyAddress(data.profile.propertyAddress);
    setPan(data.profile.pan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, data.isDemo]);

  const saveProfile = () => {
    updateProfile({
      landlordName: landlordName.trim(),
      propertyName: propertyName.trim(),
      propertyAddress: propertyAddress.trim(),
      pan: pan.trim().toUpperCase(),
    });
    Alert.alert('Saved', 'Landlord details updated. They appear on rent receipts.');
  };

  const confirmClear = () =>
    Alert.alert(
      'Clear demo data?',
      'All tenants and payments will be removed so you can start with your own data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear all', style: 'destructive', onPress: clearAll },
      ],
    );

  return (
    <Screen>
      <Header title="Settings" subtitle="Landlord details & app data" />

      <Text style={styles.sectionTitle}>Landlord details (for receipts)</Text>
      <Field label="Landlord name" value={landlordName} onChangeText={setLandlordName} placeholder="e.g. R. Murugan" />
      <Field label="Property name" value={propertyName} onChangeText={setPropertyName} placeholder="e.g. Sri Lakshmi Apartments" />
      <Field label="Property address" value={propertyAddress} onChangeText={setPropertyAddress} placeholder="e.g. Coimbatore – 641035" />
      <Field label="Landlord PAN (optional, HRA receipts)" value={pan} onChangeText={setPan} placeholder="Stored only on this phone" />
      <PrimaryButton label="Save landlord details" onPress={saveProfile} />

      <Text style={styles.sectionTitle}>App data</Text>
      <Card>
        <Text style={styles.muted}>
          {data.isDemo
            ? 'Demo data is active (sample tenants, phone numbers and PAN). Clear it to start with your own property.'
            : 'Your own data is stored only on this phone. No account, no server.'}
        </Text>
      </Card>
      <PrimaryButton label="Reset demo data" color={colors.primaryDark} onPress={resetDemo} />
      <PrimaryButton label="Clear demo data / start fresh" color={colors.red} onPress={confirmClear} />

      <Card>
        <Text style={styles.aboutTitle}>About RentBook</Text>
        <Text style={styles.muted}>
          Offline rent book for small landlords in India. Status: in
          development — Play Store launch planned, not yet published.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.ink, marginTop: 6 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  aboutTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
});
