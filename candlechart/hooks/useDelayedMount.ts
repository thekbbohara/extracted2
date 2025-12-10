import { useEffect, useState } from 'react';

// Simplified helper if not present
const time = {
  seconds: (s: number) => s * 1000,
  zero: 0,
};

/**
 * Timing strategy for delayed mounting.
 *
 * - `number`: Delay in milliseconds using `setTimeout`
 * - `'idle'`: Mount when main thread is idle using `requestIdleCallback`
 */
export type MountDelay = number | 'idle';

/**
 * Options for the `useDelayedMount` hook.
 */
export type DelayedMountOptions = {
  /**
   * Whether to skip the delayed mount and mount immediately.
   * @default false
   */
  skipDelayedMount?: boolean;
} & (
  | {
      /**
       * Delay in milliseconds before mounting. Uses `setTimeout`.
       * @default 0
       */
      delay?: number;
      maxWait?: undefined;
    }
  | {
      /**
       * Uses `requestIdleCallback` to mount the component when the main thread is idle.
       */
      delay: 'idle';
      /**
       * The maximum amount of time to wait for `requestIdleCallback` before mounting.
       * @default time.seconds(3)
       */
      maxWait?: number;
    }
);

/**
 * ### `useDelayedMount`
 *
 * Returns a boolean that starts `false` and becomes `true` after a delay or when idle.
 * Useful for deferring expensive components to improve initial render performance.
 *
 * @param options.delay - Timing: milliseconds or 'idle' for requestIdleCallback
 * @param options.maxWait - Max wait for 'idle' before forcing mount
 * @param options.skipDelayedMount - Skip delay and mount immediately
 *
 * @returns Boolean indicating whether the component should mount
 */
export function useDelayedMount({ delay = 0, maxWait = time.seconds(3), skipDelayedMount = false }: DelayedMountOptions = {}) {
  const [shouldMount, setShouldMount] = useState(skipDelayedMount);

  useEffect(() => {
    if (!skipDelayedMount) {
      if (delay === 'idle') {
        // @ts-ignore
        if (typeof requestIdleCallback !== 'undefined') {
            // @ts-ignore
            const idleCallback = requestIdleCallback(() => setShouldMount(true), { timeout: maxWait });
            // @ts-ignore
            return () => cancelIdleCallback(idleCallback);
        } else {
             // Fallback for environment without requestIdleCallback
             const timeout = setTimeout(() => setShouldMount(true), 1);
             return () => clearTimeout(timeout);
        }
      } else {
        const timeout = setTimeout(() => setShouldMount(true), delay);
        return () => clearTimeout(timeout);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return shouldMount;
}
