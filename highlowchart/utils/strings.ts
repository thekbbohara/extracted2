
const subscriptDigits: { [key: string]: string } = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

const superscriptDigits: { [key: string]: string } = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

export function toSubscript(digit: string) {
  'worklet';
  if (digit.length !== 1) {
    // Falback or throw, simplified here to just return digit if fails but expected single char
    return subscriptDigits[digit] || digit;
  }
  return subscriptDigits[digit] || digit;
}

export function toSuperscript(digit: string) {
  'worklet';
  if (digit.length !== 1) {
    return superscriptDigits[digit] || digit;
  }
  return superscriptDigits[digit] || digit;
}
