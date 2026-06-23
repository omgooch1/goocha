import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

const POLL_INTERVAL = 30000;

export function useAdminData(enabled) {
  const [data, setData] = useState({ catalog: [], applications: [], feedback: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.adminGetData();
      setData(result);
    } catch (err) {
      if (err.status === 401) {
        throw err;
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;

    refresh();
    intervalRef.current = setInterval(refresh, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, refresh]);

  const login = async (password) => {
    await api.adminLogin(password);
  };

  const logout = async () => {
    try {
      await api.adminLogout();
    } catch {
      /* ignore */
    }
    setData({ catalog: [], applications: [], feedback: [] });
  };

  return {
    data,
    loading,
    error,
    refresh,
    login,
    logout,
  };
}
