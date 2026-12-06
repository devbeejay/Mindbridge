import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';

export default function BreatheScreen() {
  return (
    <Screen title="Breathe">
      <PlannedFlows
        items={[
          '6 breathing, grounding and relaxation exercises (Flow 4)',
          '8 CBT exercises through one shared player',
          'Works offline and respects reduced motion',
        ]}
      />
    </Screen>
  );
}
