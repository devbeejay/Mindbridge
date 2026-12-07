import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { CrisisIcon, CrisisLayout } from '@/components/crisis';
import { Button, Card, CardDivider, Note, Text, TextField } from '@/components/ui';
import { DEFAULT_TRUSTED_MESSAGE } from '@/features/crisis/copy';
import { useCrisis } from '@/features/crisis/useCrisis';
import { isValidPhone, launcher, normalisePhone } from '@/services/crisis';
import { useTheme } from '@/theme';

const INTRO_MESSAGE =
  "I've added you as my trusted contact in MindBridge. If I ever send you our message, please call me or come and find me. Is that okay?";

/**
 * Trusted contact setup (crisis support, Phase 1). Linked from Need help and
 * from Profile (account flow). Saved on the device only. MindBridge never
 * sends anything: "Text" opens the phone's SMS app with the message filled in.
 *
 * DRAFT WORDING: clinical review required before launch (PRD v1.2 §8).
 */
export default function TrustedContactScreen() {
  const t = useTheme();
  const { status, contact, saveContact, removeContact } = useCrisis();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(DEFAULT_TRUSTED_MESSAGE);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  // Fill the form from what is saved when editing starts.
  const startEditing = () => {
    if (contact) {
      setName(contact.name);
      setPhone(contact.phone);
      setMessage(contact.message);
    }
    setJustSaved(false);
    setEditing(true);
  };

  const showForm = status === 'ready' && (!contact || editing);

  const onSave = async () => {
    const next = {
      name: name.trim() ? undefined : 'Add their name',
      phone: isValidPhone(phone) ? undefined : 'Enter a phone number, like 0803 123 4567 or +234 803 123 4567',
      message: message.trim() ? undefined : 'Write the message you agreed with them',
    };
    setErrors(next);
    if (next.name || next.phone || next.message) return;
    setSaving(true);
    try {
      await saveContact({ name: name.trim(), phone: normalisePhone(phone), message: message.trim() });
      setEditing(false);
      setJustSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const openText = async (body: string) => {
    if (!contact) return;
    const result = await launcher.text(contact.phone, body);
    router.push({ pathname: '/crisis/message-ready', params: result === 'failed' ? { failed: '1' } : {} });
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <CrisisLayout title="Trusted contact">
        {status === 'loading' ? <Text color="inkMuted">Loading…</Text> : null}
        {status === 'error' ? (
          <Note icon="alert" tone="danger">
            Couldn&apos;t open your saved contact. You can still add one below.
          </Note>
        ) : null}

        {showForm || status === 'error' ? (
          <>
            <Text color="inkMuted">
              Choose someone you trust, and agree a short message with them. When things get hard, one tap opens your SMS app
              with that message ready.
            </Text>
            <TextField label="Their name" value={name} onChangeText={setName} error={errors.name} autoComplete="name" textContentType="name" />
            <TextField
              label="Their phone number"
              value={phone}
              onChangeText={setPhone}
              error={errors.phone}
              helperText="Nigerian numbers start with 0 or +234"
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
            />
            <TextField
              label="Your pre-agreed message"
              value={message}
              onChangeText={setMessage}
              error={errors.message}
              helperText="Agree this with them first, so they know what it means and what to do."
              multiline
            />
            <Note icon="lock" tone="neutral">
              Saved on this phone only. MindBridge never sends this message. You choose when to send it.
            </Note>
            <Button label="Save trusted contact" loading={saving} loadingLabel="Saving…" onPress={onSave} />
            {editing ? <Button variant="text" label="Cancel" onPress={() => setEditing(false)} /> : null}
          </>
        ) : null}

        {status === 'ready' && contact && !editing ? (
          <>
            {justSaved ? (
              <Note icon="checkGreen" tone="success" live>
                Saved. {contact.name} is your trusted contact.
              </Note>
            ) : null}
            <Card gap={3}>
              <View style={{ gap: t.spacing[1] }}>
                <Text variant="labelStrong">{contact.name}</Text>
                <Text color="inkMuted">{contact.phone}</Text>
              </View>
              <CardDivider />
              <Text variant="caption" color="inkMuted">
                Your message
              </Text>
              <Text>{contact.message}</Text>
            </Card>
            <Button
              icon={<CrisisIcon name="message" color={t.colors.onPrimary} size={20} />}
              label={`Text ${contact.name} now`}
              onPress={() => openText(contact.message)}
            />
            {justSaved ? (
              <Button variant="secondary" label={`Let ${contact.name} know you added them`} onPress={() => openText(INTRO_MESSAGE)} />
            ) : null}
            <Text variant="caption" color="inkMuted">
              Your SMS app opens with the message ready. Nothing is sent until you press send there.
            </Text>
            <View style={[styles.row, { gap: t.spacing[2] }]}>
              <Button variant="soft" label="Edit" onPress={startEditing} style={styles.grow} />
              <Button variant="dangerOutline" label="Remove" onPress={() => setConfirmRemove(true)} style={styles.grow} />
            </View>
            {confirmRemove ? (
              <Card variant="sunken" gap={3}>
                <Text variant="labelStrong">Remove {contact.name}?</Text>
                <Text color="inkMuted">Their number and your message will be deleted from this phone.</Text>
                <View style={[styles.row, { gap: t.spacing[2] }]}>
                  <Button variant="secondary" label="Keep contact" onPress={() => setConfirmRemove(false)} style={styles.grow} />
                  <Button
                    variant="danger"
                    label="Remove contact"
                    onPress={async () => {
                      await removeContact();
                      setConfirmRemove(false);
                      setJustSaved(false);
                      setName('');
                      setPhone('');
                      setMessage(DEFAULT_TRUSTED_MESSAGE);
                    }}
                    style={styles.grow}
                  />
                </View>
              </Card>
            ) : null}
          </>
        ) : null}
      </CrisisLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  grow: { flexGrow: 1, flexBasis: 120 },
});
