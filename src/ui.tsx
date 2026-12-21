import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors } from './theme';
import { Tenant, TenantStatus, formatINR } from './types';

// Small shared building blocks so every screen looks like the prototype.

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
      {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const chipColors: Record<TenantStatus, { fg: string; bg: string }> = {
  PAID: { fg: colors.green, bg: colors.greenLight },
  PARTIAL: { fg: colors.amber, bg: colors.amberLight },
  OVERDUE: { fg: colors.red, bg: colors.redLight },
  DUE: { fg: colors.muted, bg: colors.line },
};

export function StatusChip({ status }: { status: TenantStatus }) {
  const c = chipColors[status];
  return (
    <View style={[styles.chip, { backgroundColor: c.bg }]}>
      <Text style={[styles.chipText, { color: c.fg }]}>{status}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  color = colors.primary,
  textColor = colors.white,
}: {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: pressed ? 0.85 : 1 },
      ]}>
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'phone-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
      />
    </View>
  );
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function TenantRow({
  tenant,
  status,
  pending,
  onPress,
  onRemind,
}: {
  tenant: Tenant;
  status: TenantStatus;
  pending: number;
  onPress: () => void;
  onRemind?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.tenantRow}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(tenant.name)}</Text>
      </View>
      <View style={styles.tenantInfo}>
        <Text style={styles.tenantName}>{tenant.name}</Text>
        <Text style={styles.tenantSub}>
          Room {tenant.room} • Rent {formatINR(tenant.monthlyRent)}
          {pending > 0 && status !== 'DUE'
            ? ` • ${formatINR(pending)} pending`
            : ''}
        </Text>
        {onRemind && pending > 0 ? (
          <Pressable onPress={onRemind} hitSlop={8}>
            <Text style={styles.remindLink}>Send WhatsApp reminder</Text>
          </Pressable>
        ) : null}
      </View>
      <StatusChip status={status} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: 16, paddingBottom: 32, gap: 14 },
  header: {
    backgroundColor: colors.primary,
    margin: -16,
    marginBottom: 4,
    padding: 20,
    paddingTop: 24,
  },
  headerTitle: { color: colors.white, fontSize: 26, fontWeight: '700' },
  headerSubtitle: { color: '#C4E6E0', fontSize: 14, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 8,
  },
  chip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  chipText: { fontSize: 12, fontWeight: '700' },
  button: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '700' },
  field: { gap: 6 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
  },
  tenantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  tenantInfo: { flex: 1, gap: 2 },
  tenantName: { fontSize: 16, fontWeight: '700', color: colors.ink },
  tenantSub: { fontSize: 13, color: colors.muted },
  remindLink: { fontSize: 13, fontWeight: '600', color: colors.whatsapp, marginTop: 2 },
});
