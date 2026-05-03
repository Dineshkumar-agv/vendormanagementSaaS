import { useState } from 'react';
import { getApiError } from '../api/client';

export function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run<T>(action: () => Promise<T>) {
    setLoading(true);
    setError(null);
    try {
      return await action();
    } catch (caughtError) {
      const message = getApiError(caughtError);
      setError(message);
      throw caughtError;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, setError, run };
}
