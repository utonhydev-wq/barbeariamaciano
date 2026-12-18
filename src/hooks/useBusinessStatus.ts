import { useEffect, useState } from 'react';
import { getBusinessStatus, type BusinessStatus } from '../utils/businessHours';

export function useBusinessStatus(intervalMs = 30_000): BusinessStatus {
  const [status, setStatus] = useState<BusinessStatus>(() => getBusinessStatus());

  useEffect(() => {
    const update = () => setStatus(getBusinessStatus());
    const timer = window.setInterval(update, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return status;
}
