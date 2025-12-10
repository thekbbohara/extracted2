import {
  Easing,
  SharedValue,
  WithDecayConfig,
  WithSpringConfig,
  WithTimingConfig,
  makeMutable,
  withDecay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type AnimationCallback = {
  onFinish?: (finished?: boolean) => void;
  remaining: number;
};

type CompletionCallback = AnimationCallback['onFinish'];

const ZERO_DURATION: WithTimingConfig = { duration: 0, easing: Easing.linear };

const displayLinkPrimer = makeMutable(0);

/**
 * #### `🪄 Animator 🪄`
 *
 * A worklet class that orchestrates a single `requestAnimationFrame` loop on the UI thread,
 * calling `onFrame` once per frame until all active animations have finished.
 */
export class Animator {
  private __workletClass = true;

  private onFrame: () => void;
  private frameId: number | null = null;
  private completionCallbacks = new Set<(wasRunning: boolean) => void>();
  private pendingCallbacks = new Set<AnimationCallback>();

  constructor(onFrame: () => void) {
    this.onFrame = onFrame;
  }

  // ============ Internal Methods ============================================= //

  private incrementFrameId(): void {
    if (this.frameId === null) this.frameId = 0;
    else this.frameId += 1;
  }

  private requestFrame(callback: () => void): void {
    this.incrementFrameId();
    requestAnimationFrame(callback);
  }

  private startAnimationLoop(): void {
    if (this.frameId == null) {
      const loop = (): void => {
        this.onFrame();
        if (this.pendingCallbacks.size) this.requestFrame(loop);
        else this.stopAnimationLoop();
      };
      this.requestFrame(loop);
    }
  }

  private stopAnimationLoop(): void {
    this.frameId = null;
    if (!this.completionCallbacks.size) return;
    this.completionCallbacks.forEach(cb => cb(true));
    this.completionCallbacks.clear();
  }

  private primeDisplayLink(): void {
    if (this.frameId !== null) return;

    displayLinkPrimer.value = withTiming(displayLinkPrimer.value + 1, { duration: 100, easing: Easing.linear }, finished => {
      if (finished) displayLinkPrimer.value = 0;
    });
  }

  private runAnimations(
    values: SharedValue<number>[],
    onFinish: CompletionCallback | undefined,
    initiator: (sv: SharedValue<number>, i: number, onComplete: (finished?: boolean) => void) => void
  ): void {
    this.primeDisplayLink();

    const callback: AnimationCallback = { remaining: values.length, onFinish };
    this.pendingCallbacks.add(callback);

    const onComplete = (finished?: boolean) => {
      callback.remaining -= 1;
      if (!callback.remaining) {
        callback.onFinish?.(finished);
        this.pendingCallbacks.delete(callback);
      }
    };

    for (let i = 0; i < values.length; i++) {
      initiator(values[i], i, onComplete);
    }
    this.startAnimationLoop();
  }

  // ============ Public Animation Methods ==================================== //

  public decay(value: SharedValue<number>, config: WithDecayConfig, onFinish?: CompletionCallback): void;
  public decay(values: SharedValue<number>[], config: WithDecayConfig, onFinish?: CompletionCallback): void;
  public decay(valuesOrValue: SharedValue<number> | SharedValue<number>[], config: WithDecayConfig, onFinish?: CompletionCallback): void {
    const values = Array.isArray(valuesOrValue) ? valuesOrValue : [valuesOrValue];
    this.runAnimations(values, onFinish, (sv, _, onComplete) => {
      sv.value = withDecay(config, onComplete);
    });
  }

  public direct(value: SharedValue<number>, target: number): void;
  public direct(values: SharedValue<number>[], targets: number[]): void;
  public direct(valuesOrValue: SharedValue<number> | SharedValue<number>[], targetsOrTarget: number | number[]): void {
    const values = Array.isArray(valuesOrValue) ? valuesOrValue : [valuesOrValue];
    const targets = Array.isArray(targetsOrTarget) ? targetsOrTarget : [targetsOrTarget];
    this.runAnimations(values, undefined, (sv, i, onComplete) => {
      sv.value = withTiming(targets[i], ZERO_DURATION, onComplete);
    });
  }

  public spring(value: SharedValue<number>, target: number, config: WithSpringConfig, onFinish?: CompletionCallback): void;
  public spring(values: SharedValue<number>[], targets: number[], config: WithSpringConfig, onFinish?: CompletionCallback): void;
  public spring(
    valuesOrValue: SharedValue<number> | SharedValue<number>[],
    targetsOrTarget: number | number[],
    config: WithSpringConfig,
    onFinish?: CompletionCallback
  ): void {
    const values = Array.isArray(valuesOrValue) ? valuesOrValue : [valuesOrValue];
    const targets = Array.isArray(targetsOrTarget) ? targetsOrTarget : [targetsOrTarget];
    this.runAnimations(values, onFinish, (sv, i, onComplete) => {
      sv.value = withSpring(targets[i], config, onComplete);
    });
  }

  public timing(value: SharedValue<number>, target: number, config: WithTimingConfig, onFinish?: CompletionCallback): void;
  public timing(values: SharedValue<number>[], targets: number[], config: WithTimingConfig, onFinish?: CompletionCallback): void;
  public timing(
    valuesOrValue: SharedValue<number> | SharedValue<number>[],
    targetsOrTarget: number | number[],
    config: WithTimingConfig,
    onFinish?: CompletionCallback
  ): void {
    const values = Array.isArray(valuesOrValue) ? valuesOrValue : [valuesOrValue];
    const targets = Array.isArray(targetsOrTarget) ? targetsOrTarget : [targetsOrTarget];
    this.runAnimations(values, onFinish, (sv, i, onComplete) => {
      sv.value = withTiming(targets[i], config, onComplete);
    });
  }

  // ============ Public Utility Methods ======================================= //

  public isRunningAnimationLoop(): boolean {
    return this.frameId !== null && this.pendingCallbacks.size > 0;
  }

  public runAfterAnimations(fn: (wasRunning: boolean) => void): void {
    if (!this.isRunningAnimationLoop()) {
      fn(false);
      return;
    }
    this.completionCallbacks.add(fn);
  }

  public dispose(resetOnFrame = true): void {
    this.frameId = null;
    this.pendingCallbacks.clear();
    this.stopAnimationLoop();
    displayLinkPrimer.value = 0;
    if (!resetOnFrame) return;

    this.onFrame = () => {
      return;
    };
  }
}
