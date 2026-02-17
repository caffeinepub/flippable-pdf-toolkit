# Specification

## Summary
**Goal:** Fix the blank live page by correcting TanStack Router setup to avoid routing recursion and ensure the root route renders child routes via the real TanStack `<Outlet>`.

**Planned changes:**
- Ensure there is exactly one `<RouterProvider>` mounted in the React render tree (mounted by the app entry, not by any route components).
- Update the root layout route to render TanStack Router’s `<Outlet>` (from `@tanstack/react-router`) so child routes display correctly under the shared Header/Footer.
- Verify all existing routes (`/`, `/convert`, `/compress`, `/merge`, `/extract`, `/premium`, `/payment-success`, `/payment-failure`) continue rendering their pages without infinite loops or console recursion.

**User-visible outcome:** Loading the live site at `/` shows the app content (no blank page), and navigating to all existing routes works normally under the shared layout.
