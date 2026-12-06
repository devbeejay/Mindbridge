import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { BottomNav, bottomNavItems } from '@/components/navigation/BottomNav';
import { SideNav } from '@/components/navigation/SideNav';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useLayout } from '@/hooks/useLayout';

export default function TabsLayout() {
  const { completed, limitedAccess, hydrated } = useOnboarding();
  const { nav } = useLayout();
  // Set-up is saved on the device; wait for it to be read so returning people
  // are not sent through set-up again. The splash screen covers this moment.
  if (!hydrated) return null;
  // TODO: in limited access, lock Journal and Insights (Figma 443:1055).
  if (!completed && !limitedAccess) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      // Phones (under 834): bottom bar. Tablets: left rail. Desktop: left sidebar.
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
