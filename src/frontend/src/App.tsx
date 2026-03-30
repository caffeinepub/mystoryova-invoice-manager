import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import DashboardPage from "./pages/DashboardPage";
import InvoiceFormPage from "./pages/InvoiceFormPage";
import InvoiceViewPage from "./pages/InvoiceViewPage";
import LoginPage from "./pages/LoginPage";

const isAuthenticated = () =>
  localStorage.getItem("mystoryova_auth") === "true";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    if (!isAuthenticated()) throw redirect({ to: "/login" });
  },
  component: DashboardPage,
});

const invoicesNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/invoices/new",
  beforeLoad: () => {
    if (!isAuthenticated()) throw redirect({ to: "/login" });
  },
  validateSearch: (search: Record<string, unknown>) => ({
    duplicate:
      typeof search.duplicate === "string" ? search.duplicate : undefined,
  }),
  component: InvoiceFormPage,
});

const invoicesEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/invoices/$id/edit",
  beforeLoad: () => {
    if (!isAuthenticated()) throw redirect({ to: "/login" });
  },
  component: InvoiceFormPage,
});

const invoicesViewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/invoices/$id",
  beforeLoad: () => {
    if (!isAuthenticated()) throw redirect({ to: "/login" });
  },
  component: InvoiceViewPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  indexRoute,
  invoicesNewRoute,
  invoicesEditRoute,
  invoicesViewRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
