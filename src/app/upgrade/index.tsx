import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { PayIcon } from '@/components/subscription/PayIcon';
import { OptionCard, PlaceholderPricingNote, UpgradeLayout } from '@/components/subscription/parts';
import { Button, Card, Note, SelectGroup, Text } from '@/components/ui';
import { comparison, defaultPlanId, legalLinks, plans, plusBenefits, type Plan, type PlanId } from '@/config/subscription';
import { useSubscriptionDemo } from '@/features/subscription/demo';
import { formatDate, formatNaira, monthlyEquivalent, perInterval, spokenNaira, yearlySaving } from '@/features/subscription/format';
import { isPlanId, useSubscription } from '@/features/subscription/subscriptionState';
import { useLayout } from '@/hooks/useLayout';
import { scaleHeading, useTheme } from '@/theme';

/** "Unlimited reflections, 30 and 90-day mood trends and the full CBT exercise library." */
function benefitSentence(items: string[]) {
  const parts = items.map((x, i) => (i === 0 ? x : x.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())));
  const last = parts.pop();
  return `${parts.length ? `${parts.join(', ')} and ${last}` : last}.`;
}

function planSubtitle(plan: Plan) {
  if (plan.interval === 'year') {
    return [`${formatNaira(monthlyEquivalent(plan))} a month`, plan.trialDays ? `${plan.trialDays}-day free trial` : null].filter(Boolean).join(' · ');
  }
  return plan.note ?? '';
}

function finePrint(plan: Plan) {
  const price = `${formatNaira(plan.priceKobo)} a ${plan.interval}`;
  const lead = plan.trialDays ? `Free for ${plan.trialDays} days by card, then ${price}.` : `${price}.`;
  return `${lead} Cancel any time. Pay by card, bank transfer or USSD.`;
}

/** Figma Flow 7: Paywall (Naira) (350:839). Benefits trimmed to Phase 1. */
export default function PaywallScreen() {
  const t = useTheme();
  const layout = useLayout();
  const params = useLocalSearchParams<{ plan?: string; demo?: string }>();
  useSubscriptionDemo(params.demo);
  const { entitlements, pending, studentVerified } = useSubscription();
  const [planId, setPlanId] = useState<PlanId>(isPlanId(params.plan) ? params.plan : defaultPlanId);
  const plan = plans.find((p) => p.id === planId)!;
  const headline = scaleHeading(24, layout);

  const cta = plan.trialDays ? `Start ${plan.trialDays}-day free trial` : 'Continue';

  return (
    <UpgradeLayout
      title="MindBridge+"
      footer={
        <>
          <Button label={cta} size="lg" fullWidth onPress={() => router.push(`/upgrade/checkout?plan=${planId}`)} />
          <Text variant="caption" color="inkMuted" style={styles.center}>
            {finePrint(plan)}
          </Text>
          <View style={[styles.links, { gap: t.spacing[1] }]}>
            <Button variant="text" label="Restore purchase" onPress={() => router.push('/upgrade/restore')} />
            <Button variant="text" label="Terms" onPress={() => void Linking.openURL(legalLinks.terms)} />
            <Button variant="text" label="Privacy" onPress={() => void Linking.openURL(legalLinks.privacy)} />
          </View>
        </>
      }>
      {entitlements.tier === 'plus' && (
        <Note icon="checkGreen" tone="success" actionLabel="Manage" onPress={() => router.push('/upgrade/manage')}>
          {`You have MindBridge+ until ${formatDate(entitlements.plusUntil!)}.`}
        </Note>
      )}
      {pending && (
        <Note icon="clock" tone="warning" actionLabel="View" onPress={() => router.push('/upgrade/pending')}>
          {`A ${pending.method === 'ussd' ? 'USSD' : 'bank transfer'} payment is waiting to confirm.`}
        </Note>
      )}

      <View style={[styles.hero, { backgroundColor: t.colors.green700, gap: t.spacing[2] }]}>
        <View style={styles.row} aria-hidden>
          <FlowIcon name="sparkles" color={t.colors.mint} size={16} />
          <Text variant="caption" weight="semiBold" style={{ color: t.colors.mint, letterSpacing: 0.4 }}>
            MINDBRIDGE+
          </Text>
        </View>
        <Text accessibilityRole="header" weight="semiBold" style={{ color: t.colors.onPrimary, fontSize: headline, lineHeight: Math.round(headline * 1.25) }}>
          Go deeper, at your own pace.
        </Text>
        <Text style={{ color: t.colors.onPrimary }}>{benefitSentence(plusBenefits)}</Text>
      </View>

      <PlaceholderPricingNote />

      <View style={{ gap: t.spacing[3] }}>
        <Text variant="labelStrong" accessibilityRole="header">
          Choose a plan
        </Text>
        <SelectGroup label="Choose a plan">
          {plans.map((p) => {
            const locked = p.studentOnly && !studentVerified;
            const saving = yearlySaving(p);
            const price = formatNaira(p.priceKobo);
            if (locked) {
              return (
                <Card key={p.id} onPress={() => router.push('/upgrade/student')} accessibilityLabel={`${p.name}. ${p.note}. Verify your school email`}>
                  <View style={[styles.row, { gap: t.spacing[3] }]}>
                    <View aria-hidden style={[styles.iconDisc, { backgroundColor: t.colors.surfaceSunken }]}>
                      <PayIcon name="school" color={t.colors.pine} />
                    </View>
                    <View style={styles.flex}>
                      <Text variant="labelStrong">{p.name}</Text>
                      <Text variant="caption" color="inkMuted">
                        {p.note}
                      </Text>
                    </View>
                    <Text variant="labelStrong" style={{ color: t.colors.green700 }}>
                      Verify
                    </Text>
                  </View>
                </Card>
              );
            }
            return (
              <OptionCard
                key={p.id}
                title={p.name}
                badge={saving ? `SAVE ${saving}%` : undefined}
                subtitle={planSubtitle(p)}
                selected={planId === p.id}
                onPress={() => setPlanId(p.id)}
                accessibilityLabel={[p.name, saving ? `save ${saving}%` : null, planSubtitle(p).replace(/₦([\d,]+)/g, '$1 naira'), `${spokenNaira(p.priceKobo)} ${perInterval(p)}`]
                  .filter(Boolean)
                  .join('. ')}
                trailing={
                  <View style={styles.price}>
                    <Text weight="bold" variant="title3">
                      {price}
                    </Text>
                    <Text variant="caption" color="inkMuted">
                      {perInterval(p)}
                    </Text>
                  </View>
                }
              />
            );
          })}
        </SelectGroup>
      </View>

      <Card gap={3}>
        <View style={[styles.row, { gap: t.spacing[2] }]} aria-hidden>
          <Text variant="labelStrong" style={styles.flex}>
            Free vs MindBridge+
          </Text>
          <Text variant="caption" color="inkMuted" style={styles.col}>
            Free
          </Text>
          <Text variant="caption" weight="semiBold" style={[styles.col, { color: t.colors.green700 }]}>
            Plus
          </Text>
        </View>
        <Text accessibilityRole="header" style={styles.srOnly}>
          Free vs MindBridge+
        </Text>
        {comparison.map((row) => (
          <View
            key={row.label}
            accessible
            accessibilityLabel={`${row.label}: ${row.free ? 'free' : 'MindBridge+ only'}`}
            style={[styles.row, { gap: t.spacing[2], minHeight: 28 }]}>
            <Text style={styles.flex}>{row.label}</Text>
            <View style={styles.col}>
              {row.free ? <FlowIcon name="check" color={t.colors.green700} size={18} /> : <PayIcon name="minus" color={t.colors.inkMuted} size={18} />}
            </View>
            <View style={styles.col}>
              <FlowIcon name="check" color={t.colors.green700} size={18} />
            </View>
          </View>
        ))}
      </Card>
    </UpgradeLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  hero: { borderRadius: 20, padding: 20 },
  price: { alignItems: 'flex-end' },
  col: { width: 44, alignItems: 'center', textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  iconDisc: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
