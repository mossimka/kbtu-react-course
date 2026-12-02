import { RouterProvider } from 'react-router';
import { Providers } from './Providers.tsx';
import { router } from './router.ts';

export default function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}
