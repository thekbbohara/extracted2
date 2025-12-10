import { createPicture, SkPicture } from '@shopify/react-native-skia';

export function createBlankPicture(width: number, height: number): SkPicture {
  'worklet';
  return createPicture(
    () => {
      return;
    },
    { width, height }
  );
}
