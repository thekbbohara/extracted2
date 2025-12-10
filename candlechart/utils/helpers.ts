import { Bar } from '../types';

export function areCandlesEqual(a: Bar, b: Bar): boolean {
  'worklet';
  return a.t === b.t && a.c === b.c && a.h === b.h && a.l === b.l && a.o === b.o && a.v === b.v;
}
