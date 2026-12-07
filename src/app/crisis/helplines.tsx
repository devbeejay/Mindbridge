import { CrisisLayout, HelplineCard } from '@/components/crisis';
import { Note, Text } from '@/components/ui';
import { EMERGENCY, shownHelplines } from '@/config/helplines';

/**
 * Helplines in Nigeria. Only verified lines from src/config/helplines.ts are
 * listed. DRAFT descriptions: clinical review required before launch.
 */
export default function HelplinesScreen() {
  return (
    <CrisisLayout title="Helplines in Nigeria">
      <Text color="inkMuted">Free and confidential. You can call even if you are not sure what to say.</Text>
      <HelplineCard line={EMERGENCY} emphasis />
      {shownHelplines.map((line) => (
        <HelplineCard key={line.id} line={line} />
      ))}
      <Note icon="info" tone="neutral">
        These numbers are saved in the app, so this list works without internet. Calls need phone signal. Normal call rates
        may apply where a line isn&apos;t free.
      </Note>
    </CrisisLayout>
  );
}
