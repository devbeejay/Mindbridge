import { useWindowDimensions } from 'react-native';

/** Small phones (under 360) and large text: stack instead of squeezing columns. */
export function useTight() {
  const { width, fontScale } = useWindowDimensions();
  return width < 360 || fontScale >= 1.3;
}
