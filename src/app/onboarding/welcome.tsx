import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View, type ListViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { SkipButton } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { colors, radius, space } from '@/theme';

type Slide = { key: string; title: string; body: string } & (
  | { kind: 'illustration' }
  | { kind: 'icon'; icon: FlowIconName }
);

/**
 * Figma: Flow 1 / Welcome carousel (107:47153). Only slide 1 is drawn in
 * Figma; slides 2 and 3 follow PRD v1.2 ("3-screen welcome") and reuse
 * Flow 1 icons until the illustrations exist.
 *
 * Copy change: Figma says "in English or Pidgin". Pidgin is Phase 2, so it is
 * left out here.
 */
const slides: Slide[] = [
  {
    key: 'together',
    kind: 'illustration',
    title: "You don't have to face it alone",
    body: 'MindBridge understands your emotions and walks with you day or night, whenever you need it.',
  },
  {
    key: 'small-steps',
    kind: 'icon',
    icon: 'wind',
    title: 'Small steps, every day',
    body: 'A one-tap check-in, a short journal prompt or two minutes of breathing. Use what helps, when it helps.',
  },
  {
    key: 'private',
    kind: 'icon',
    icon: 'shieldCheck',
    title: 'Private by design',
    body: 'Your check-ins and journal are encrypted. You choose what we keep, and you can delete it any time.',
  },
];

export default function WelcomeScreen() {
  const { width: windowWidth } = useWindowDimensions();
  // Page by the list's own width, which is narrower than the window on tablets and web.
  const [width, setWidth] = useState(windowWidth);
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0];
    if (first?.index != null) setIndex(first.index);
  }, []);

  const goNext = () => {
    if (isLast) router.replace('/onboarding/sign-up');
    else listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <SkipButton onPress={() => router.replace('/onboarding/sign-up')} />
      </View>
      <FlatList
        ref={listRef}
        data={slides}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.key}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.art} aria-hidden>
              {item.kind === 'illustration' ? (
                <Image
                  source={require('../../../assets/images/onboarding/welcome-connections.png')}
                  style={styles.illustration}
                  contentFit="contain"
                />
              ) : (
                <View style={styles.iconArt}>
                  <View style={styles.iconBadge}>
                    <FlowIcon name={item.icon} size={56} color={colors.textOnPrimary} />
                  </View>
                </View>
              )}
            </View>
            <View style={styles.copy}>
              <Text variant="h6" weight="bold" style={styles.title} accessibilityRole="header">
                {item.title}
              </Text>
              <Text variant="label2" color="textMuted" style={styles.center}>
                {item.body}
              </Text>
            </View>
          </View>
        )}
      />
      <View style={styles.bottom}>
        <View style={styles.dots} accessibilityLabel={`Slide ${index + 1} of ${slides.length}`} accessible>
          {slides.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <View style={styles.buttonRow}>
          <Button label={isLast ? 'Get started' : 'Next'} fullWidth={false} onPress={goNext} style={styles.next} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.md, paddingTop: space.xs },
  slide: { flex: 1, justifyContent: 'center', paddingHorizontal: space.md, gap: space.base },
  art: { alignItems: 'center', justifyContent: 'center', height: 228, paddingBottom: space.xs },
  illustration: { width: 260, height: 220 },
  iconArt: {
    width: 200,
    height: 200,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { gap: space.sm, alignItems: 'center' },
  title: { color: colors.heading, textAlign: 'center' },
  center: { textAlign: 'center' },
  bottom: { paddingHorizontal: space.md, paddingBottom: space.base, gap: space.sm },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 20, backgroundColor: colors.primary },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  next: { paddingHorizontal: space.lg },
});
