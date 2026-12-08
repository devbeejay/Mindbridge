import { Platform } from 'react-native';

/**
 * Web: spread onto a TextInput whose surrounding box already turns green on
 * focus, so the global focus-ring rule (WebGlobalStyles) doesn't draw a
 * second, square outline inside it. Only for inputs that show focus themselves.
 */
export const webFocusRing = Platform.OS === 'web' ? ({ dataSet: { focusring: 'box' } } as object) : {};
