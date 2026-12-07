export type NotificationPermission = 'granted' | 'denied' | 'undetermined';

/** Asking for and checking notification permission. Scheduling lives in ./scheduler (Flow 6). */
export interface NotificationService {
  getPermission(): Promise<NotificationPermission>;
  /** Shows the system prompt if the OS still allows it, otherwise returns the current state. */
  requestPermission(): Promise<NotificationPermission>;
  /** Opens this app's page in system settings, where blocked notifications can be turned on. */
  openSettings(): Promise<void>;
}
