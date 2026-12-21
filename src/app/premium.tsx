import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { Card, Header, PrimaryButton, Screen } from '../ui';

// Display-only pricing screen for this MVP slice.
// No real payment integration yet — that comes with the Play Store launch
// (Google Play Billing). The app is not published yet.
export default function PremiumScreen() {
  const comingSoon = () =>
    Alert.alert(
      'Premium coming soon',
      'RentBook is still in development and not yet published on the Play Store. ' +
        'Premium payment will be added at launch through Google Play.',
    );

  return (
    <Screen>
      <Header title="Go Premium" subtitle="Simple pricing for landlords" />

      <Card>
        <View style={styles.planRow}>
          <Text style={styles.freeTitle}>FREE</Text>
          <Text style={styles.freePrice}>₹0</Text>
        </View>
        <Text style={styles.feature}>- 1 property, up to 3 tenants</Text>
        <Text style={styles.feature}>- Rent receipts</Text>
        <Text style={styles.feature}>- WhatsApp reminders</Text>
      </Card>

      <View style={styles.premiumCard}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>MOST POPULAR</Text>
        </View>
        <Text style={styles.premiumTitle}>PREMIUM</Text>
        <View style={styles.priceRow}>
          <Text style={styles.premiumPrice}>₹99</Text>
          <Text style={styles.perMonth}>/ month</Text>
          <Text style={styles.yearPrice}>or ₹799 / year</Text>
        </View>
        <Text style={styles.premiumFeature}>- Unlimited properties &amp; tenants</Text>
        <Text style={styles.premiumFeature}>- Monthly income reports</Text>
        <Text style={styles.premiumFeature}>- Backup &amp; export your data</Text>
        <Text style={styles.premiumFeature}>- No ads</Text>
      </View>

      <PrimaryButton
        label="Start Premium"
        color={colors.gold}
        textColor={colors.ink}
        onPress={comingSoon}
      />
      <Text style={styles.footerNote}>
        At launch, payment will be handled safely through Google Play.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  planRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  freeTitle: { fontSize: 16, fontWeight: '800', color: colors.muted, letterSpacing: 1 },
  freePrice: { fontSize: 28, fontWeight: '800', color: colors.ink },
  feature: { fontSize: 15, color: colors.ink },
  premiumCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    padding: 18,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gold,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  premiumTitle: { fontSize: 18, fontWeight: '800', color: colors.white, letterSpacing: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  premiumPrice: { fontSize: 44, fontWeight: '800', color: colors.white },
  perMonth: { fontSize: 16, color: '#C4E6E0' },
  yearPrice: { fontSize: 16, fontWeight: '700', color: colors.gold, marginLeft: 'auto' },
  premiumFeature: { fontSize: 15, color: colors.white },
  footerNote: { textAlign: 'center', color: colors.muted, fontSize: 13 },
});
