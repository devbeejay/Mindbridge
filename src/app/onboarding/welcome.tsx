import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View, type ListViewToken } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { SkipButton } from '@/components/onboarding';
import { privateStoryArt } from '@/components/onboarding/welcomeArt';
import { Button, Text } from '@/components/ui';
import { colors, radius, space } from '@/theme';

type Slide = { key: string; title: string; body: string } & (
  | { kind: 'image' }
  | { kind: 'svg'; xml: string }
  | { kind: 'icon'; icon: FlowIconName }
);

/**
 * Figma: Flow 1 / Welcome carousel. Slide 1 is 107:47153. Slides 2 and 3 sit
 * in the Archive section (107:47222, 107:47291); slide 2 is built from it as
 * Roseline asked (6 Dec 2026).
 *
 * Copy changes: slide 1 leaves out "in English or Pidgin" (Pidgin is Phase 2).
 * Slide 3 in Figma promises burnout detection, AI chat and therapists, which
 * are not in Phase 1, so it keeps a Phase 1 message until its copy is agreed.
 */
const slides: Slide[] = [
  {
    key: 'together',
    kind: 'image',
    title: "You don't have to face it alone",
    body: 'MindBridge understands your emotions and walks with you day or night, whenever you need it.',
  },
  {
    key: 'private',
    kind: 'svg',
    xml: privateStoryArt,
    title: 'Your story stays yours',
    body: 'End-to-end encrypted journals and AI chats. We never sell your data, and you can stay completely anonymous.',
  },
  {
    key: 'small-steps',
    kind: 'icon',
    icon: 'wind',
    title: 'Small steps, every day',
    body: 'A one-tap check-in, a short journal prompt or two minutes of breathing. Use what helps, when it helps.',
  },
];

export default function WelcomeScreen() {
  const { width: windowWidth } = useWindowDimensions();
  // Page by the list's own width, which is narrower than the window on tablets and web.
  const [width, setWidth] = useState(windowWidth);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0];
    if (first?.index != null) setIndex(first.index);
  }, []);

  const goTo = (i: number) => listRef.current?.scrollToIndex({ index: i, animated: true });
  const goNext = () => {
    if (isLast) router.replace('/onboarding/sign-up');
    else goTo(index + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        {/* Figma's last slide has no Skip; keep the row so the layout doesn't jump. */}
        <View style={isLast && styles.hidden} pointerEvents={isLast ? 'none' : 'auto'} aria-hidden={isLast}>
          <SkipButton onPress={() => router.replace('/onboarding/sign-up')} />
        </View>
      </View>
      <FlatList
        ref={listRef}
        data={slides}
        onLayout={(e) => {
          setWidth(e.nativeEvent.layout.width);
          setHeight(e.nativeEvent.layout.height);
        }}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.key}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width, height }]}>
            {/* Figma puts the art and copy low in the upper 508px block; these spacers keep that ratio. */}
            <View style={styles.spaceAbove} />
            <View style={styles.art} aria-hidden>
              {item.kind === 'svg' ? (
                <SvgXml xml={item.xml} width={260} height={220} />
              ) : item.kind === 'image' ? (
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
            <View style={styles.spaceBelow} />
          </View>
        )}
      />
      <View style={styles.bottom}>
        <View style={styles.dots} accessibilityLabel={`Slide ${index + 1} of ${slides.length}`} accessible>
          {slides.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        {isLast ? (
          <Button label="Get Started" onPress={goNext} />
        ) : (
          <View style={[styles.buttonRow, index > 0 && styles.buttonRowSplit]}>
            {index > 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => goTo(index - 1)}
                style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}>
                <Text variant="label1" weight="medium" color="textMuted">
                  Back
                </Text>
              </Pressable>
            )}
            <Button label="Next" fullWidth={false} onPress={goNext} style={styles.next} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.md, paddingTop: space.xs },
  slide: { flex: 1, paddingHorizontal: space.md, gap: space.base },
  spaceAbove: { flex: 1 },
  spaceBelow: { flex: 1.5 },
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
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  buttonRowSplit: { justifyContent: 'space-between' },
  back: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.full },
  hidden: { opacity: 0 },
  next: { paddingHorizontal: space.lg },
});
