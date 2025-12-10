import { Easing, EasingFunction, WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

const deepFreeze = <T>(obj: T): T => {
  Object.freeze(obj);
  // @ts-ignore
  Object.getOwnPropertyNames(obj).forEach(prop => {
    // @ts-ignore
    if (obj[prop] !== null && (typeof obj[prop] === 'object' || typeof obj[prop] === 'function') && !Object.isFrozen(obj[prop])) {
      // @ts-ignore
      deepFreeze(obj[prop]);
    }
  });
  return obj;
};

type EasingTypes = 'bezier' | 'in' | 'inOut' | 'out';
type EasingFunctions = Record<EasingTypes, Record<string, EasingFunction>>;

export const easing = deepFreeze({
  bezier: {
    buttonPress: Easing.bezier(0.25, 0.46, 0.45, 0.94).factory(),
    fade: Easing.bezier(0.22, 1, 0.36, 1).factory(),
  },
  in: {
    cubic: Easing.in(Easing.cubic),
    ease: Easing.in(Easing.ease),
    quad: Easing.in(Easing.quad),
    sin: Easing.in(Easing.sin),
  },
  inOut: {
    cubic: Easing.inOut(Easing.cubic),
    ease: Easing.inOut(Easing.ease),
    quad: Easing.inOut(Easing.quad),
    sin: Easing.inOut(Easing.sin),
  },
  out: {
    cubic: Easing.out(Easing.cubic),
    ease: Easing.out(Easing.ease),
    quad: Easing.out(Easing.quad),
    sin: Easing.out(Easing.sin),
  },
} satisfies EasingFunctions);

type TimingConfigs = Record<string, WithTimingConfig>;

const timingAnimations = deepFreeze({
  buttonPressConfig: { duration: 160, easing: easing.bezier.buttonPress },
  fadeConfig: { duration: 200, easing: easing.bezier.fade },
  fastFadeConfig: { duration: 100, easing: easing.bezier.fade },
  slowFadeConfig: { duration: 300, easing: easing.bezier.fade },
  slowerFadeConfig: { duration: 400, easing: easing.bezier.fade },
  slowestFadeConfig: { duration: 500, easing: easing.bezier.fade },
  tabPressConfig: { duration: 800, easing: easing.bezier.fade },
  zero: { duration: 0, easing: Easing.linear },
} as const satisfies TimingConfigs);

export const TIMING_CONFIGS = timingAnimations;
