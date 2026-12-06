import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { BottomNav, bottomNavItems } from '@/components/navigation/BottomNav';
import { SideNav } from '@/components/navigation/SideNav';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useLayout } from '@/hooks/useLayout';

export default function TabsLayout() {
  const { completed, limitedAccess } = useOnboarding();
  const { nav } = useLayout();
  // Set-up answers live in memory for now, so every cold start runs onboarding
  // until the storage slice saves them on the device.
  // TODO: in limited access, lock Journal and Insights (Figma 443:1055).
  if (!completed && !limitedAccess) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      // Phones (under 768): bottom bar. Tablets: left rail. Desktop: left sidebar.
      screenOptions={{ headerShown: false, tabBarPosition: nav === 'bottom' ? 'bottom' : 'left' }}
      tabBar={({ state, emitter, navigateToTab }) => {
        const activeKey = state.routes[state.index].name;
        const onSelect = (key: string) => {
          const route = state.routes.find((r) => r.name === key);
          if (!route) return;
          const focused = state.routes[state.index].key === route.key;
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return nav === 'bottom' ? (
          <BottomNav activeKey={activeKey} onSelect={onSelect} />
        ) : (
          <SideNav variant={nav} activeKey={activeKey} onSelect={onSelect} />
        );
      }}>
      {bottomNavItems.map((item) => (
        <Tabs.Screen key={item.key} name={item.key} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}
