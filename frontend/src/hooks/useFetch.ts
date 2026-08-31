import { useState, useEffect, useCallback, useRef } from 'react';
import type { ApiError } from '../types';

interface UseFetchResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFetch<T>(fetchFn: () => Promise<T>, deps: unknown[] = []): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchFnRef = useRef(fetchFn);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchFnRef.current();
      setData(result);
    } catch (err) {
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const axiosError = err as { response?: { status: number; data?: ApiError } };
        const status = axiosError.response?.status;
        const message = axiosError.response?.data?.message;

        switch (status) {
          case 400:
            setError(message || 'Datos inválidos');
            break;
          case 401:
            setError('No autorizado. Inicia sesión nuevamente.');
            break;
          case 403:
            setError('No tienes permisos para realizar esta acción');
            break;
          case 404:
            setError(message || 'Recurso no encontrado');
            break;
          case 409:
            setError(message || 'Conflicto: el recurso ya existe');
            break;
          case 0:
            setError('Error de red. Verifica tu conexión.');
            break;
          default:
            setError(message || 'Error inesperado');
        }
      } else if (err instanceof Error) {
        setError(
          err.message.includes('Network') || err.message.includes('ERR_NETWORK')
            ? 'Error de red. Verifica tu conexión.'
            : err.message
        );
      } else {
        setError('Error desconocido');
      }
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void execute();
  }, [execute, ...deps]);

  return { data, isLoading, error, refetch: execute };
}