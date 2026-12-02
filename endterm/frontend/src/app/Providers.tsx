import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import { useEffect, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { restoreSession } from '../store/authSlice.ts';
import { useAppDispatch } from '../store/hooks.ts';
import { storageService } from '../services/storageService.ts';
import { store } from './store.ts';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function SessionBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    storageService.clearLegacyToken();
    void dispatch(restoreSession());
  }, [dispatch]);

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#4f46e5',
              borderRadius: 10,
              colorBgLayout: '#f5f6fb',
            },
          }}
        >
          <SessionBootstrap>{children}</SessionBootstrap>
        </ConfigProvider>
      </QueryClientProvider>
    </Provider>
  );
}
