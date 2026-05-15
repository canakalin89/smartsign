import { QueryClient } from '@tanstack/react-query';

// 4xx hataları kalıcıdır — tekrar denemenin anlamı yok; sadece geçici 5xx/network için retry
const isTransientError = (error) => {
	const status = error?.status ?? error?.response?.status;
	if (status == null) return true; // network/timeout
	if (status >= 400 && status < 500) return false;
	return true;
};

export const queryClientInstance = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: (failureCount, error) => {
				if (!isTransientError(error)) return false;
				return failureCount < 2; // toplam 3 deneme
			},
			retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
			staleTime: 30_000,
			gcTime: 10 * 60_000,
		},
		mutations: {
			retry: (failureCount, error) => {
				if (!isTransientError(error)) return false;
				return failureCount < 1; // mutation için yalnızca 1 retry (idempotent değil)
			},
			retryDelay: (attemptIndex) => Math.min(800 * 2 ** attemptIndex, 4000),
		},
	},
});