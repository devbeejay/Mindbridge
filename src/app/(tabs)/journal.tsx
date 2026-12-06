import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';

export default function JournalScreen() {
  return (
    <Screen title="Journal">
      <PlannedFlows
        items={[
          'Guided journal with CBT prompts, saved offline (Flow 3)',
          'Weekly reflection',
          'Gentle safety check-in',
        ]}
      />
    </Screen>
  );
}
