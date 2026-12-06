import { Redirect } from 'expo-router';

import { ComponentGallery } from '@/features/gallery/ComponentGallery';

/**
 * Component gallery for previews and design review. Only on in builds made
 * with EXPO_PUBLIC_COMPONENT_GALLERY=1; everywhere else it goes to Today.
 */
export default function GalleryScreen() {
  if (process.env.EXPO_PUBLIC_COMPONENT_GALLERY !== '1') return <Redirect href="/" />;
  return <ComponentGallery />;
}
