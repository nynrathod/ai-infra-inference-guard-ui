/**
 * Application root: providers only. The providers are layered so the toast
 * surface can be used by pages, and the router below everything.
 */
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AppProvider } from './store/AppStore';
import { ToastProvider } from './components/ui/Toast';
import { appRoutes } from './pages/routes';

const router = createBrowserRouter(appRoutes);

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <RouterProvider router={router} />
      </AppProvider>
    </ToastProvider>
  );
}
