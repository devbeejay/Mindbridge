/** Topics from Figma Flow 3 ("What is it about?" and the list filters). */
export type JournalTag = 'work' | 'sleep' | 'family' | 'money';

/** One journal entry. The first line doubles as its title in the list. */
export type JournalEntry = {
  id: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  body: string;
  tags: JournalTag[];
  /** The prompt shown while writing, if any (see features/journal/prompts.ts). */
  promptId?: string;
  /**
   * When the gentle safety check-in was last shown for this entry, so editing
   * the same entry does not show it again and again.
   */
  safetyPromptedAt?: string;
  /** Offline-first (PRD v1.2): saved on the device first, sent when sync arrives (Flow 6). */
  sync: 'pending' | 'synced';
};

/** Ticks on the weekly reflection's "Try this week" list. */
export type ReflectionProgress = {
  /** First day of the reflection's range, YYYY-MM-DD. */
  weekStart: string;
  done: string[];
};

/** Where journal entries live. The app only talks to this interface. */
export interface JournalStore {
  /** All entries, newest first. Rejects if the device store can't be read. */
  list(): Promise<JournalEntry[]>;
  /** Insert or replace by id. Rejects if the entry could not be written. */
  save(entry: JournalEntry): Promise<void>;
  remove(id: string): Promise<void>;
  /**
   * The entry being written, kept apart from saved entries so a failed save
   * or a closed app loses nothing.
   */
  getDraft(): Promise<JournalEntry | null>;
  saveDraft(entry: JournalEntry | null): Promise<void>;
  getReflectionProgress(): Promise<ReflectionProgress | null>;
  saveReflectionProgress(progress: ReflectionProgress): Promise<void>;
  /** Removes every entry, draft and reflection tick (account deletion, Flow 8). */
  clear(): Promise<void>;
}
