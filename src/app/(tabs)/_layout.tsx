import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { BottomNav, bottomNavItems } from '@/components/navigation/BottomNav';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';

export default function TabsLayout() {
  const { completed, limitedAccess } = useOnboarding();
  // Set-up answers live in memory for now, so every cold start runs onboarding
  // until the storage slice saves them on the device.
  // TODO: in limited access, lock Journal and Insights (Figma 443:1055).
  if (!completed && !limitedAccess) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, emitter, navigateToTab }) => (
        <BottomNav
          activeKey={state.routes[state.index].name}
          onSelect={(key) => {
            const route = state.routes.find((r) => r.name === key);
            if (!route) return;
            const focused = state.routes[state.index].key === route.key;
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          }}
        />
      )}>
      {bottomNavItems.map((item) => (
        <Tabs.Screen key={item.key} name={item.key} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}
