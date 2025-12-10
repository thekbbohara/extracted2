import { convertToRGBA, isColor } from 'react-native-reanimated';

/**
 * Convert color to hex string
 */
export function colorToHex(r: number, g: number, b: number): string {
  'worklet';
  return `#${Math.round(r * 255)
    .toString(16)
    .padStart(2, '0')}${Math.round(g * 255)
    .toString(16)
    .padStart(2, '0')}${Math.round(b * 255)
    .toString(16)
    .padStart(2, '0')}`;
}

/**
 * Calculates a solid color that looks the same as applying a semi-transparent foreground
 * color over a background color
 */
export function getSolidColorEquivalent({
  background,
  foreground,
  opacity,
}: {
  background: string;
  foreground: string;
  opacity: number;
}): string {
  'worklet';

  const [fgR, fgG, fgB] = convertToRGBA(foreground);
  const [bgR, bgG, bgB] = convertToRGBA(background);

  const blendedR = fgR * opacity + bgR * (1 - opacity);
  const blendedG = fgG * opacity + bgG * (1 - opacity);
  const blendedB = fgB * opacity + bgB * (1 - opacity);

  return colorToHex(blendedR, blendedG, blendedB);
}

export const opacityWorklet = (color: string, opacity: number) => {
  'worklet';

  if (isColor(color)) {
    const rgbaColor = convertToRGBA(color);
    return `rgba(${rgbaColor[0] * 255}, ${rgbaColor[1] * 255}, ${rgbaColor[2] * 255}, ${opacity})`;
  } else {
    return color;
  }
};
