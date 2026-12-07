/** One run of an exercise, finished or ended early. Saved on the device. */
export type ExerciseSession = {
  id: string;
  exerciseId: string;
  startedAt: string;
  endedAt: string;
  /** Time actually spent (paused time not counted). */
  seconds: number;
  /** false = the person ended it early. */
  completed: boolean;
  /** "How do you feel now?" on Session complete. */
  feeling?: 'calmer' | 'same' | 'tense';
  sync: 'pending' | 'synced';
};

export type ExercisePrefs = {
  /** Vibrate on each breath change (breathing player). */
  haptics: boolean;
  /** Spoken cues. Off until recordings exist. */
  voice: boolean;
};

export interface ExerciseSessionStore {
  list(): Promise<ExerciseSession[]>;
  add(session: ExerciseSession): Promise<void>;
  update(id: string, patch: Partial<Omit<ExerciseSession, 'id'>>): Promise<void>;
  getPrefs(): Promise<ExercisePrefs>;
  setPrefs(prefs: ExercisePrefs): Promise<void>;
}

export type AudioStatus =
  | { state: 'checking' }
  | { state: 'missing' }
  | { state: 'downloading'; progress: number }
  | { state: 'failed' }
  | { state: 'ready' };

/**
 * Audio guides are downloaded once and then play offline. There are no
 * recordings yet: the placeholder service only remembers that a pack was
 * "downloaded" and the player follows its timer with text captions.
 * Swap in a real implementation (expo-file-system + expo-audio) behind this
 * interface when the clinical team supplies the audio.
 */
export interface AudioPackService {
  status(packId: string): Promise<'missing' | 'ready'>;
  /** Resolves when the pack is on the device. Calls onProgress with 0..1. */
  download(packId: string, onProgress: (p: number) => void, signal?: { cancelled: boolean }): Promise<void>;
  remove(packId: string): Promise<void>;
}
