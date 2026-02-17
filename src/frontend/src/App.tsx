import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import HomePage from './pages/HomePage';
import ConvertPdfToWordPage from './pages/tools/ConvertPdfToWordPage';
import CompressPdfPage from './pages/tools/CompressPdfPage';
import MergePdfsPage from './pages/tools/MergePdfsPage';
import ExtractImagesPage from './pages/tools/ExtractImagesPage';
import PremiumPage from './pages/PremiumPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentFailurePage from './pages/PaymentFailurePage';
import Header from './components/Header';
import Footer from './components/Footer';
import { Toaster } from './components/ui/sonner';

const rootRoute = createRootRoute({
  component: () => (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const convertRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/convert',
  component: ConvertPdfToWordPage,
});

const compressRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/compress',
  component: CompressPdfPage,
});

const mergeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/merge',
  component: MergePdfsPage,
});

const extractRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/extract',
  component: ExtractImagesPage,
});

const premiumRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/premium',
  component: PremiumPage,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailurePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  convertRoute,
  compressRoute,
  mergeRoute,
  extractRoute,
  premiumRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
