/**
 * Ultra-Fast Client Data Hook with SWR
 * Auto-caching, auto-revalidation, instant UI updates
 */

import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useClients() {
  const { data, error, isLoading, mutate } = useSWR('/api/clients', fetcher, {
    revalidateOnFocus: false, // Don't refetch on tab focus
    revalidateOnReconnect: false, // Don't refetch on reconnect
    dedupingInterval: 60000, // Dedupe requests within 1 minute
    fallbackData: { clients: [] }, // Prevent hydration errors
  });

  return {
    clients: data?.clients || [],
    isLoading,
    isError: error,
    refresh: mutate,
  };
}

export function useDashboard() {
  const { data, error, isLoading, mutate } = useSWR('/api/dashboard', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 120000, // 2 minutes for dashboard
    fallbackData: { clients: [], periodData: [] }, // Prevent hydration errors
  });

  return {
    clients: data?.clients || [],
    periodData: data?.periodData || [],
    isLoading,
    isError: error,
    refresh: mutate,
  };
}

export function useClientDetails(clientId: string) {
  const { data, error, isLoading, mutate } = useSWR(
    clientId ? `/api/clients/${clientId}/details` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      fallbackData: { client: null },
    }
  );

  return {
    client: data?.client || null,
    isLoading,
    isError: error,
    refresh: mutate,
  };
}

export function useClientHistory(clientId: string) {
  const { data, error, isLoading, mutate } = useSWR(
    clientId ? `/api/clients/${clientId}/history` : null,
    fetcher,
    {
      revalidateOnFocus: true, // Refresh when user returns to tab
      revalidateOnReconnect: true, // Refresh on reconnect
      dedupingInterval: 5000, // Reduced to 5 seconds for faster updates
      refreshInterval: 0, // No auto-refresh
      fallbackData: { history: [] },
    }
  );

  return {
    history: data?.history || [],
    isLoading,
    isError: error,
    refresh: mutate,
  };
}
