import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 300_000,
      retry(failureCount, error) {
        const maybeStatus = (error as { status?: number }).status;
        if (maybeStatus && [400, 401, 403, 404].includes(maybeStatus)) {
          return false;
        }
        return failureCount < 1;
      }
    },
    mutations: {
      retry: false
    }
  }
});
