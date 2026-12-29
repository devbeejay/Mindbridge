import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountIcon, type AccountIconName } from '@/components/account/AccountIcon';
import { Screen } from '@/components/Screen';
import { MindBridgePlusRow } from '@/components/subscription/MindBridgePlusRow';
import { SyncIcon, syncSummary } from '@/components/sync';
import { Card, IconButton, ListRow, SwitchRow, Tag, Text } from '@/components/ui';
import { formatLongDate } from '@/features/account/format';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { reminderSummary } from '@/features/reminders/useReminderSettings';
import { useSync } from '@/features/sync/SyncContext';
import type { AuthUser } from '@/services/auth';
import { useTheme, useThemePreference } from '@/theme';

/** Owned by the crisis support flow. */
const TRUSTED_CONTACT_ROUTE = '/crisis/trusted-contact' as Href;
const SAFETY_PLAN_ROUTE = '/crisis/safety-plan' as Href;

const METHOD_LABEL: Record<AuthUser['method'], string> = {
  phone: 'Signed in with your phone number',
  email: 'Signed in with email',
  google: 'Signed in with Google',
  apple: 'Signed in with Apple',
  anonymous: 'Using MindBridge without an account',
};

/**
 * Figma: Flow 8 / Profile and settings. Groups: preferences, safety,
 * privacy and data, account. The High contrast switch comes from PR 6.
 */
export default function ProfileScreen() {
  const t = useTheme();
  const { mode, setPreference } = useThemePreference();
  const { user, displayName, consent } = useOnboarding();
  const { reminderPrefs } = useCheckIns();
  const sync = useSync();
  const icon = (name: AccountIconName, color = t.colors.green700) => <AccountIcon name={name} color={color} />;

  return (
    <Screen title="Profile">
      <AccountCard user={user} displayName={displayName} />
      <MindBridgePlusRow />

      <Section title="Preferences">
        <ListRow icon={icon('globe')} title="Language" subtitle="English" onPress={() => router.push('/account/language')} />
        {/* PRD v1.2 high contrast mode. Follows the phone's setting until changed here. */}
        <Card padding={0}>
          <SwitchRow
            title="High contrast"
            description="Stronger text and edges"
            value={mode === 'highContrast'}
            onValueChange={(on) => setPreference(on ? 'highContrast' : 'light')}
          />
        </Card>
        <ListRow
          icon={<SyncIcon name="bell" color={t.colors.green700} />}
          title="Notifications"
          subtitle={reminderSummary(reminderPrefs)}
          onPress={() => router.push('/settings/reminders')}
        />
      </Section>

      <Section title="Safety">
        <ListRow
          icon={icon('contact', t.colors.helpIcon)}
          tone="help"
          title="Trusted contact"
          subtitle="Someone to message on a hard day"
          onPress={() => router.push(TRUSTED_CONTACT_ROUTE)}
        />
        <ListRow
          icon="anchor"
          tone="help"
          title="Safety plan"
          subtitle="Your steps for a hard moment, even offline"
          onPress={() => router.push(SAFETY_PLAN_ROUTE)}
        />
      </Section>

      <Section title="Privacy and data">
        <ListRow
          icon="shieldCheck"
          title="Privacy choices"
          subtitle={consent ? `Last changed ${formatLongDate(consent.recordedAt)}` : 'What we keep and why'}
          onPress={() => router.push('/account/privacy')}
        />
        <ListRow
          icon={<SyncIcon name="sync" color={t.colors.green700} size={18} />}
          title="Data and sync"
          subtitle={syncSummary(sync)}
          onPress={() => router.push('/settings/data-sync')}
        />
        <ListRow
          icon={icon('download')}
          title="Export my data"
          subtitle="A copy of everything, as a file"
          onPress={() => router.push('/account/export')}
        />
      </Section>

      <Section title="Account">
        <ListRow icon={icon('signOut')} title="Sign out" onPress={() => router.push('/account/sign-out')} />
        <ListRow
          icon={icon('trash', t.colors.danger)}
          title="Delete account"
          subtitle={user?.isAnonymous ? 'Deletes everything straight away' : '14 days to change your mind'}
          onPress={() => router.push('/account/delete')}
        />
      </Section>
    </Screen>
  );
}

function AccountCard({ user, displayName }: { user: AuthUser | null; displayName: string | null }) {
  const t = useTheme();
  const contact = user?.email ?? user?.phone;
  const name = displayName ?? contact ?? (user?.isAnonymous ? 'Anonymous' : 'Your account');
  // Array.from keeps letters outside the basic range whole.
  const initial = displayName || (user && !user.isAnonymous) ? Array.from(name)[0].toUpperCase() : null;
  // With a name on top, the line under it says which account this is.
  const detail = displayName && contact ? contact : user ? METHOD_LABEL[user.method] : 'Not signed in';
  return (
    <Card gap={3}>
      <View style={styles.account}>
        <View style={[styles.avatar, { backgroundColor: t.colors.green700 }]} aria-hidden>
          {initial ? (
            <Text variant="title2" color="onPrimary">
              {initial}
            </Text>
          ) : (
            <AccountIcon name="contact" color={t.colors.onPrimary} size={24} />
          )}
        </View>
        <View style={styles.accountText}>
          <Text variant="labelStrong" color="pine" numberOfLines={1}>
            {name}
          </Text>
          <Text variant="caption" color="inkMuted">
            {detail}
          </Text>
        </View>
        {user ? (
          <IconButton
            icon={<AccountIcon name="pencil" color={t.colors.green700} />}
            variant="soft"
            accessibilityLabel="Edit profile"
            onPress={() => router.push('/account/edit')}
          />
        ) : null}
      </View>
      {user?.isAnonymous ? (
        <Tag label="Your data stays on this phone only" tone="neutral" icon="lock" />
      ) : null}
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="labelStrong" color="inkMuted" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  account: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  accountText: { flex: 1, gap: 2 },
  section: { gap: 8 },
});
