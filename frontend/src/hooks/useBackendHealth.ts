import { useEffect, useState } from 'react';

import { getHealth } from '../services/api';

type BackendStatus = 'loading' | 'ready' | 'unavailable';

export function useBackendHealth(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>('loading');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    getHealth(controller.signal)
      .then(() => {
        if (active) setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('unavailable');
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return status;
}
