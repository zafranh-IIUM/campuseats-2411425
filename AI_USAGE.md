# AI usage log

## Week 1
- Tool(s): 
Gemini (Antigravity VS Code Extension)

- What I asked for:
I uploaded my Week 1 lab PDFs and asked the AI to summarize my tasks, provide a step-by-step work plan, and help generate the static JSX components and CSS to match the lab requirements.

- What I kept, changed or rejected, and why: 
I kept the overall component structure and CSS styling the AI provided. However, I rejected some code earlier that tried to use `useState` and `props`, because I learned that Week 1 strictly requires a static UI with hardcoded data inside the components. 

- One thing the AI got wrong and how I fixed it: 
The AI initially tried to run terminal commands (like `ls` and `dir`) directly in my workspace to set things up for me. I rejected the terminal permissions and told the AI to just guide me, as I wanted to type the code and run the commands myself to learn.

## Week 2
- Tool(s): 
Gemini (Antigravity VS Code Extension)

- What I asked for:
I provided the Lab 2 sheet and lecture slides, asking for a detailed work plan and implementation for Week 2: migrating data to `src/data/vendors.js`, refactoring components to receive props, implementing list rendering with `.map()` and keys, setting up state in `App.jsx` for selected vendor and cart count, and building my personal feature for matric ending in 5 (Daily special banner).

- What I kept, changed or rejected, and why: 
I kept the component architecture (`Header`, `VendorCard`, `MenuList`, `MenuItemCard`, `SpecialBanner`), the clean data structure in `vendors.js`, and the immutable state update pattern (`[...prev, item]`). I made sure `selectedVendor` is calculated as a derived value using `vendors.find()` instead of extra state to follow the "If you can compute it, don't store it" principle taught in class.

- One thing the AI got wrong and how I fixed it: 
The AI initially suggested storing both `selectedVendor` and `selectedVendorId` in `useState`, which violates the single source of truth rule. I corrected it to store only `selectedVendorId` in state and derive `selectedVendor` on each render, preventing state synchronization bugs.

## Week 3
- Tool(s): 
Gemini (Antigravity VS Code Extension)

- What I asked for:
I uploaded the Week 3 lab sheet and lecture slides, asking the AI to explain the requirements in detail and provide an implementation plan for:
1. Migrating data to a mock API (`public/api/vendors.json`) and data fetching via `useEffect` with loading and error states (`Status.jsx`).
2. Lifting cart state up to `App.jsx`, deriving totals and item counts with `reduce`.
3. Building interactive `CartPage.jsx` and `CartItem.jsx` with `+`, `-`, and remove handlers.
4. Implementing a controlled checkout form with validation (`CheckoutForm.jsx`).
5. Implementing personal feature step for Digit 5: Live countdown to the daily special's end time using `useEffect + setInterval` with cleanup in `SpecialBanner.jsx`.

- What I kept, changed or rejected, and why:
I kept the full architecture recommended in the lab sheet, including the `reloadKey` pattern for retry, the `AbortController` cleanup in the effect, and the derived state calculations (`cartCount` and `total` via `reduce`). I also ensured the Digit 5 personal feature properly clears its `setInterval` when unmounting.

- One thing the AI got wrong and how I fixed it:
The AI initially attempted to execute terminal commands in the background before explaining the lab steps. I instructed the AI to explain the concepts and plan first so I could understand the architecture and review the code before execution.

## Week 4
- Tool(s):
Gemini (Antigravity VS Code Extension)

- What I asked for:
I provided the Week 4 lab sheet and reference materials (Custom Hooks, Context API, React Router 8, and the CampusEats DOM), asking the AI to first explain the concepts and build order in detail, create a checklist.

- What I kept, changed or rejected, and why:
I kept the modular separation into `src/hooks/`, `src/context/`, `src/pages/`, and `src/components/`, the `try/catch` blocks inside `useLocalStorage`, the 8-item value shared by `CartProvider` (with `count` and `total` derived using `.reduce()`), and the React Router 8 setup (`BrowserRouter`, `Layout` with `<Outlet />`, `NavLink` with `end` on `"/"`, `useParams()`, and `useNavigate()`). I rejected the AI's attempt to run `git add` and `git commit` directly so I could run the git commands and separate my feature commit myself.

- One thing the AI got wrong and how I fixed it:
In the initial version of `useVendors.js` (and `SpecialBanner.jsx`), calling `setLoading(true)` or `setTimeLeft(calculateRemaining())` synchronously at the top of `useEffect` triggered ESLint's `react-hooks/set-state-in-effect` error. We fixed this by moving `setLoading(true)` and `setError(null)` into the `reload()` function in `useVendors.js` and using lazy initial state `useState(() => calculateRemaining())` for the countdown timer so `npm run lint` and `npm run build` pass with zero errors.

## Week 5
- Tool(s):
Gemini (Antigravity VS Code Extension)

- What I asked for:
I provided the Week 5 lecture slides, Lab 5 sheet, route selection guide, and my Firebase configuration. I asked the AI to explain the entire roadmap first, identify my assigned personal feature from my matric number ending in 5, and then build the full Firebase setup: environment variables in `.env.local`, `firebase.js`, `AuthProvider.jsx` with `useAuth`, friendly error messages in `authErrors.js`, `LoginPage`, `RegisterPage`, `ProtectedRoute.jsx`, and updating the header and `HomePage` daily specials.

- What I kept, changed or rejected, and why:
I kept the separation between `AuthContext` and `AuthProvider.jsx`, the persistent auth listener using `onAuthStateChanged` with clean unsubscription, and the route guarding pattern in `ProtectedRoute.jsx` with an explicit loading check before redirecting. For the Digit 5 personal feature, I ensured that signed-in users see their personalized greeting with the active countdown, while guests see a prompt linking them to log in.

- One thing the AI got wrong and how I fixed it:
The AI initially omitted the `.env.local` entry in `.gitignore`, assuming Vite's wildcard `*.local` would be sufficient for all platforms. We explicitly added `.env.local` to `.gitignore` to guarantee secret keys are never committed to git under any circumstances.

## Week 6
- Tool(s):
Gemini (Antigravity VS Code Extension)

- What I asked for:
I provided the Week 6 lecture slides, Lab 6 sheet, NoSQL comparison sheets, and walkthrough materials. I asked the AI to explain the complete Firestore architecture, model our data into collections and subcollections (`vendors`, `menu`, `orders`), establish the services layer (`vendors.js` and `orders.js`), update custom hooks with `onSnapshot` real-time listeners, wire batch order placement with multi-vendor cart splitting, implement `OrderStatus` and `OrderActions` for order modification and cancellation while in 'Received' status, and adapt Personal Feature Digit 5 to count down from a live Firestore `Timestamp`.

- What I kept, changed or rejected, and why:
I kept the 4-layer architecture strictly isolating direct Firestore imports inside `src/services/` so that UI components only interact with hooks. I kept the atomic multi-vendor grouping in `placeOrders` using `writeBatch(db)`. In `subscribeToMyOrders`, I kept the JavaScript sorting pattern on `createdAt` to avoid needing composite indexes in test mode. For the personal feature, I stored `specialEndsAt` as a Firestore `Timestamp` directly on the menu item so editing the timestamp in the Firebase console updates the active countdown in real time.

- One thing the AI got wrong and how I fixed it:
When querying orders in `subscribeToMyOrders`, trying to combine `where('studentUid', '==', uid)` with `.orderBy('createdAt', 'desc')` triggers a Firestore error requiring a composite index. We resolved this by querying with `where()` and sorting the snapshot results by timestamp in memory in JavaScript, preventing index creation delays during lab testing.

## Week 7
- Tool(s):
Gemini (Antigravity VS Code Extension)

- What I asked for:
I uploaded the Week 7 lecture slides, Lab 7 sheet, "Lab 7 at a glance" guide, and architecture overview, and asked the AI to guide and teach me the Week 7 concepts in detail (authentication vs authorisation, storing roles in `users/{uid}`, why hiding buttons with `RoleRoute` is not security, how "rules are not filters" affects queries, atomic `writeBatch` approvals, `firestore.rules` conditions using `request.auth`, `resource.data`, `request.resource.data`, and `diff()`, and why we use link-based menu photos instead of paid Cloud Storage). I also asked the AI to review what I built in Week 6 and guide/implement the Week 7 changes: user profiles and role routes, vendor application and admin approval, the vendor dashboard (`VendorOrders`, `MenuManager`, optional photo links), Personal Feature Digit 5 dashboard controls for setting today's daily special and `specialEndsAt`, `firestore.rules`, and my Week 7 reflection.

- What I kept, changed or rejected, and why:
I kept the clean 4-layer architecture (`src/services/users.js`, `vendors.js`, `orders.js`), the reusable `useSubscription` hook, atomic `writeBatch` updates in both `approveVendor()` and `setDailySpecial()`, and the Lab 7 `firestore.rules` (using `diff().affectedKeys().hasOnly([...])` and parent `vendorOwner()` lookups to protect menus, orders, and Digit 5 `specialEndsAt`). I ensured no `git commit`, `git tag`, or console changes were automated so I could perform the Firebase Console steps (promoting my account to admin, re-seeding, linking my vendor test account, publishing rules, and testing in the Rules Playground) myself.

- One thing the AI got wrong and how I fixed it:
The lab sheet's starter `useSubscription` pattern called `setLoading(true)` synchronously inside `useEffect` and omitted `subscribe` from the dependency array, which triggers React 19 ESLint errors (`react-hooks/set-state-in-effect` and `react-hooks/exhaustive-deps`) in our project setup. We fixed this by deriving `loading` from a serialized dependency key in `src/hooks/useSubscription.js` and keying `DailySpecialForm` in `src/components/MenuManager.jsx` so `npm run lint` and `npm run build` pass with zero errors.

## Week 8
- Tool(s):
Gemini (Antigravity VS Code Extension)

- What I asked for:
I uploaded the Week 8 lecture slides, Firebase Hosting step-by-step guide, "Lab 8 at a glance", and Lab 8 sheet, asking the AI to explain the Week 8 concepts in detail (React Profiler, `memo`/`useCallback`/`useMemo`, `React.lazy` + `Suspense`, Vitest + React Testing Library with AAA & `vi.mock`, and Firebase Hosting SPA rewrites) and help implement B1–B4, Firebase Hosting deployment, and Week 8 documentation.

- What I kept, changed or rejected, and why:
I kept the performance optimizations (`memo(MenuItemCard)`, `useCallback` and `useMemo` in `CartProvider.jsx`, and `React.lazy` + `Suspense` for `DashboardPage`, `AdminPage`, and `SeedPage`), the extracted pure functions in `src/validation.js` and `src/features.js` (Digit 5 countdown), the four Vitest test suites in `src/__tests__/`, and the `firebase.json` SPA rewrite + `firestore.rules` config. I explicitly kept Git staging, committing, tagging (`week-8`, `firebase-done`), and M2 console screenshots manual so I could commit the personal feature test separately and verify everything on my phone before tagging.

- One thing the AI got wrong and how I fixed it:
During the performance pass, simply wrapping `MenuItemCard` in `memo` and stabilizing `CartProvider` was not enough on its own because `VendorPage.jsx` was creating a brand-new `items` array via `menu.map(...)` on every render—and placing `useMemo` after early `if (loading)` returns would violate React's Rules of Hooks. We fixed this by placing `useMemo` unconditionally before the early returns in `VendorPage.jsx`, keeping `item` object references stable whenever only cart state changes.



