import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';

export default function InsightsScreen() {
  return (
    <Screen title="Insights">
      <PlannedFlows
        items={[
          'Mood timeline for 7, 30 and 90 days, with a text summary for each chart (Flow 5)',
          'Streaks',
        ]}
      />
    </Screen>
  );
}
