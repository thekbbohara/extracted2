import { DependencyList, useEffect } from 'react';

const EMPTY_DEPS: DependencyList = [];

export function useCleanup(cleanup: () => void, deps: DependencyList = EMPTY_DEPS): void {
  useEffect(() => {
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
