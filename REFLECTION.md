# Week 1 Reflection: Components and JSX

**1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?**
Imperative programming means giving step-by-step instructions on *how* to change the screen (like manually creating elements and appending them to the DOM with `document.querySelector`). Declarative programming (React) means describing *what* the UI should look like based on our current data, and letting React figure out how to update the DOM automatically.

**2. Why must a component name start with a capital letter?**
React requires capital letters so it can distinguish between custom React components (like `<Header />`) and standard HTML tags (like `<header>` or `<div>`). If we use a lowercase letter, React treats it as a built-in HTML element instead of calling our component function.

**3. What does a fragment `<>...</>` do, and why not just use a `<div>`?**
React components must return a single root element. A fragment allows us to group multiple sibling elements together without adding an extra, unnecessary `<div>` wrapper to the final browser DOM. This keeps the DOM clean and prevents CSS Flexbox or Grid layout issues.

**4. Name one benefit of splitting the UI into small components.**
It makes the code reusable and easier to maintain. For example, instead of copying and pasting the markup for every food item, we write one `MenuItemCard` component and reuse it across our entire menu. Each component has one clear job, making debugging much simpler.

---

# Week 2 Reflection: Props, Lists, State and Events

**1. What is the difference between `props` and `state` in React?**
`props` are read-only inputs passed *down* from a parent component to a child component (like passing `item` and `onAdd` into `MenuItemCard`), and a child must never mutate its own props. `state` (`useState`) is mutable data owned *inside* a component that changes over time in response to user actions (like selecting a vendor or adding to the cart), triggering a re-render when updated.

**2. Why does React require a `key` prop when rendering lists with `.map()`, and why is an array index a bad key?**
React uses the `key` prop (such as `key={vendor.id}` or `key={item.id}`) to uniquely identify each element across renders so it knows exactly which items were added, removed, or reordered. Using an array index (`0, 1, 2...`) is bad when lists can be filtered, sorted, or modified because the index changes whenever items shift positions, which can cause React to mix up component state and re-render the wrong elements.

**3. Why must we update arrays and objects in state immutably (e.g., `[...prev, item]`) instead of using `.push()`?**
React detects state changes by comparing object/array references (`Object.is`). If we mutate an existing array in place with `cart.push(item)` and pass the same array reference to `setCart(cart)`, React sees the exact same memory reference and will not trigger a re-render. Creating a new array with spread syntax (`[...prev, item]`), `.map()`, or `.filter()` gives React a new reference so it reliably updates the UI.

**4. What does "data flows down, events flow up" mean in CampusEats?**
Parent components own the state and pass data *down* to children via props (e.g., `MenuList` passing `item` down to `MenuItemCard`). When a user clicks a button inside the child component, the child does not modify parent state directly; instead, it calls an event handler callback passed via props (like `onClick={() => onAdd(item)}`), sending the event *up* to the owner of the state.

---

# Week 3 Reflection: Forms, Lifted State and Effects

**1. What is a controlled component/input, and why is it useful?**
In a controlled component (such as `CheckoutForm.jsx`), each input's value is driven by React state (`value={values.name}`) and every change triggers an `onChange` handler that updates that state (`handleChange`). React state serves as the single source of truth, making it straightforward to validate inputs on submit, show field-specific error messages, and reset fields.

**2. What does "Derive, don't store" mean, and why is it important in React?**
If a value can be calculated from existing state, you should compute it during render rather than storing it in a separate `useState` variable. In CampusEats, `count` and `total` are derived directly from `cart` using `cart.reduce(...)`. Storing them in separate state variables would risk state desynchronization bugs if `cart` updated without updating `count` or `total`.

**3. Why did we need to "lift state up" for the cart into `App.jsx` in Week 3?**
Sibling components in React cannot pass state directly to each other. In Week 3, three separate parts of the UI needed access to the cart:
- `Header` needed the total item count for the cart badge.
- `MenuList` / `SpecialBanner` needed to add items to the cart.
- `CartPage` needed the cart lines to display items, adjust quantities (`−` / `+`), remove items, and place orders.
Lifting `cart` to their closest common ancestor (`App.jsx`) provided a single source of truth.

**4. When does code inside `useEffect` run, and why did we need an `AbortController` cleanup function?**
`useEffect` runs *after* React renders the component and updates the DOM, keeping rendering pure while handling side effects like fetching `/api/vendors.json`. We return `() => controller.abort()` as a cleanup function so that if the component unmounts or `reloadKey` changes while a fetch is still in flight, the outdated request is cancelled instead of trying to update state on an unmounted component.

**5. How does the `reloadKey` dependency work in `useEffect` for data fetching?**
Passing `[reloadKey]` in the dependency array tells React to run the effect on mount and re-run it whenever `reloadKey` changes. When a fetch fails, clicking "Try again" in `<ErrorMessage />` calls `reload()`, which increments `reloadKey` (`setReloadKey((k) => k + 1)`) and triggers a fresh `fetch`.

**6. How does checkout validation work before placing an order?**
In `CheckoutForm.jsx`, `handleSubmit` calls `event.preventDefault()` to stop the browser from reloading the page, then passes `values` into `validate(values)`:
- `name.trim().length >= 3`
- `mahallah` is selected
- `pickupTime` is between `'07:00'` and `'22:00'`
If `validate` returns any keys in the `errors` object, those error messages are rendered below each field. Only when `Object.keys(found).length === 0` does the form call `onPlaceOrder(values)`.

**7. Why is a cleanup function needed for timers (Personal Feature: Digit 5 Countdown)?**
In `SpecialBanner.jsx` (and `HomePage.jsx`), `setInterval` ticks every 1000ms to update the countdown until 10:00 PM. When the user navigates to another page, the component unmounts. Returning `() => clearInterval(timerId)` from `useEffect` stops the timer on unmount, preventing memory leaks and unnecessary background ticks.

---

# Week 4 Reflection: Custom Hooks, Context and Routing

**1. What is the difference between a custom hook and Context ("Hooks share logic, not state; Context shares state")?**
A custom hook like `useVendors()` is like a recipe card: every component that calls `useVendors()` creates its own independent `useState` variables and runs its own `fetch`. In contrast, Context (`CartProvider`) is like one shared pot on the table: `CartProvider` holds a single instance of `cart` and `orders` at the top of the app, and every component calling `useCart()` (`Header`, `VendorPage`, `MenuList`, `CartPage`, `OrdersPage`) reads and updates that exact same state without prop drilling.

**2. How does `useLocalStorage` work, and why do we use lazy initial state and `try / catch`?**
`useLocalStorage(key, initialValue)` wraps `useState` and `useEffect`. We pass a function `() => { ... }` to `useState` (lazy initialization) so `localStorage.getItem(key)` and `JSON.parse()` only run once when the component mounts rather than on every render. Whenever `value` changes, `useEffect` saves `JSON.stringify(value)` with `localStorage.setItem()`. Wrapping both operations in `try / catch` ensures that malformed JSON or disabled browser storage falls back gracefully to `initialValue` instead of crashing the app.

**3. Why does `useCart()` check `if (!context)` and throw an error?**
`CartContext` is initialized with `createContext(null)`. If a developer accidentally calls `useCart()` inside a component that is not wrapped inside `<CartProvider>`, `useContext(CartContext)` returns `null`. Throwing `new Error('useCart must be used inside <CartProvider>')` fails fast with a clear, actionable message.

**4. Why do we use `<Link>` and `<NavLink>` instead of `<a href="...">`, and why does the `"/"` `NavLink` need the `end` prop?**
A plain `<a href="/cart">` forces the browser to request a new HTML document from the server, reloading the entire page and resetting React memory. `<Link>` and `<NavLink>` perform client-side routing—updating the URL and swapping only `<Outlet />` inside `Layout.jsx` without a page reload. `<NavLink>` also adds an `.active` class when its path matches the current URL; adding `end` to `<NavLink to="/" end>` ensures `"/"` only matches the exact home route rather than matching every URL that starts with `"/"`.

**5. Why do `/vendor/abc` and `/xyz` show two different screens?**
- Visiting `/vendor/abc` matches the route `path="vendor/:id"` with `useParams()` returning `{ id: 'abc' }`. `VendorPage` renders, searches `vendors.find((v) => v.id === id)`, gets `undefined`, and displays the `"Vendor not found"` message.
- Visiting `/xyz` does not match `/`, `vendor/:id`, `cart`, or `orders`, so React Router falls through to the catch-all route `path="*"` and renders `NotFoundPage` (404).

---

# Week 5 Reflection: Firebase Setup and Authentication

**1. Why do we store Firebase configuration in `.env.local`, and why is it fine that this config is visible in the browser?**
We store Firebase configuration values in `.env.local` to prevent hardcoding project credentials into our source code and to keep them out of Git repositories. In Vite, only environment variables prefixed with `VITE_` are bundled and exposed to client-side code (`import.meta.env`). Having this configuration visible in the browser client bundle is completely normal and secure because Firebase config does not grant administrator privileges; it only tells the Firebase JavaScript SDK which Google Cloud project to communicate with. Real access control and data security are enforced server-side by Firebase Authentication and Firestore Security Rules.

**2. What does "Don't ask who is signed in: listen" mean, and why is the `loading` state crucial in `AuthProvider`?**
Firebase authentication runs asynchronously. When an application first loads, Firebase needs a moment to read existing session tokens from indexedDB and verify them with Google's servers. If we simply checked `auth.currentUser` synchronously on startup, it would always return `null`. Instead, we listen with `onAuthStateChanged(auth, callback)`, which fires whenever a user signs in, signs out, or initializes. While waiting for the first verification response, `loading` remains `true`. This `loading` guard prevents `ProtectedRoute` from mistakenly assuming the user is logged out on a page refresh, which would otherwise cause an annoying flash of the login page.

**3. How does `ProtectedRoute` work as a layout route, and why do we pass `location.pathname` in `state`?**
In React Router, `ProtectedRoute` acts as a guard layout route wrapping protected sub-routes (`/cart` and `/orders`). If `loading` is true, it renders a loading indicator; if `user` is authenticated, it renders `<Outlet />` to reveal the protected page. If unauthenticated, it returns `<Navigate to="/login" replace state={{ from: location.pathname }} />`. Passing `location.pathname` in `state` allows `LoginPage` to inspect `location.state?.from` and automatically redirect the student back to the exact page they were trying to visit after logging in, rather than resetting them to the home page.

**4. Why must methods like `login`, `register`, and `logout` in `AuthProvider` return Promises or use `async / await`?**
Network calls to Firebase Auth (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signInWithPopup`, `signOut`) are asynchronous operations that return Promises. Returning those Promises from `AuthProvider` allows consumer components (like `LoginPage` and `RegisterPage`) to `await` them inside `try / catch` blocks. This allows pages to toggle loading states (`busy`), disable submit buttons during in-flight requests, and gracefully catch and display error messages.

**5. Why do we map Firebase error codes to friendly sentences in `authErrors.js`?**
Firebase throws technical error objects containing machine codes (e.g., `auth/invalid-credential`, `auth/weak-password`, `auth/email-already-in-use`). Displaying raw API error strings damages user experience and confuses non-technical users. Centralizing error mapping in `src/authErrors.js` converts technical codes into friendly, actionable English sentences while keeping UI components focused purely on presentation.

**6. How does the Personal Feature (Digit 5: Daily Special with Countdown) adapt to authenticated users?**
On the `HomePage`, the daily special section uses `useAuth()` to distinguish between logged-in students and guests. When a user is signed in, the section greets them personally (`⭐ Today's special for <displayName>`) and runs the active countdown timer toward 10:00 PM. For guest visitors, the special details are replaced with a clear call-to-action prompt (`Log in to see today's special`) linking directly to `/login`. This encourages sign-in while preserving free browsing for the rest of the vendor directory.

---

# Week 6 Reflection: Cloud Firestore (CRUD and Real-Time Data)

**1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.**
When the user clicks "Place order" in `CheckoutForm.jsx`, `handleSubmit` intercepts the native submit event, validates the inputs, and invokes `onPlaceOrder(values)`. This calls `handlePlaceOrder(details)` in `CartPage.jsx`, which in turn executes `placeOrders(user, cart, details)` in `src/services/orders.js`. Inside `placeOrders`, the items in the cart are grouped by `vendorId` using a `Map()`, and a `writeBatch(db)` is prepared to generate one distinct order document per vendor with an auto-generated ID, embedding denormalized item lines, total price, customer info, `status: 'Received'`, and `serverTimestamp()`. Once `batch.commit()` succeeds, `CartPage` calls `clearCart()` and navigates the user to `/orders`. On `OrdersPage.jsx`, the custom hook `useMyOrders()` has an active `useEffect` calling `subscribeToMyOrders(user.uid)` from `src/services/orders.js`, which sets up a real-time `onSnapshot` listener on the Firestore query `where('studentUid', '==', uid)`. The moment the new document arrives on Firestore's servers, `onSnapshot` automatically triggers its callback with the updated snapshot, sorts the documents in JavaScript, and calls `setOrders(data)` internally within `useMyOrders`. We never call `setOrders` ourselves in `handlePlaceOrder` because Firestore's real-time push model makes local optimistic updates redundant; the database itself pushes the single source of truth straight into our listener.

**2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price instead of storing only IDs?**
The `orders` collection is modeled as a top-level collection rather than a subcollection under `vendors` or `users` because orders need to be accessed from multiple independent viewpoints. Students need to query all orders where `studentUid == uid` across various vendors, while vendor managers in later weeks need to query orders where `vendorId == id`. Storing orders at the root makes both query paths fast, scalable, and independent. Furthermore, NoSQL databases like Firestore do not support relational SQL `JOIN` operations at query time. By denormalizing (copying) the `vendorName`, item `name`, and snapshot `price` into each order document at checkout, an order can be fetched and rendered in a single, lightweight read without issuing secondary round-trips for every item. Most importantly, this snapshot preserves historical accuracy: if a vendor changes their shop name or raises the price of an item tomorrow, past customer receipts must accurately reflect the exact price paid at the time of purchase.

**3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.**
For Personal Feature (Digit 5 — Daily special with countdown), the data lives inside the menu subcollection of each vendor document in Firestore at the path:
`vendors/{vendorId}/menu/{itemId}`
The fields holding this data are:
- `special: true` (boolean flag marking the menu item as a featured daily deal)
- `specialEndsAt: <Timestamp>` (Firestore Timestamp representing the exact expiry deadline of the special offer)

The line of code that reads this data from Firestore is located in `src/services/vendors.js` inside `subscribeToMenu()`:
```javascript
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          vendorId,
          ...d.data(),
        })),
      ),
    onError,
  )
}
```
This is consumed by `useVendor(vendorId)` in `src/hooks/useVendor.js`, which passes the `specialItem` down to `SpecialBanner.jsx`. In `SpecialBanner.jsx`, line 28 calculates remaining duration from the timestamp:
```javascript
setTimeLeft(calculateRemaining(specialItem?.specialEndsAt))
```
When `specialEndsAt` is edited live in the Firebase console, `onSnapshot` fires, `useVendor` updates the menu state, and `SpecialBanner` immediately recalculates and updates the countdown on screen without a browser refresh.

---

# Week 7 Reflection: Roles, Security Rules and Storage

**1. Copy one rule from your `firestore.rules` (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.**
```js
match /orders/{orderId} {
  allow read: if signedIn()
    && (resource.data.studentUid == request.auth.uid
        || resource.data.vendorOwnerUid == request.auth.uid
        || isAdmin());

  allow create: if signedIn()
    && request.resource.data.studentUid == request.auth.uid
    && request.resource.data.status == 'Received'
    && request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId);

  allow update: if signedIn()
    && resource.data.vendorOwnerUid == request.auth.uid
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status']);

  allow update: if signedIn()
    && resource.data.studentUid == request.auth.uid
    && resource.data.status == 'Received'
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['pickupTime']);

  allow delete: if signedIn()
    && resource.data.studentUid == request.auth.uid
    && resource.data.status == 'Received';
}
```
Line by line, `allow read` checks `signedIn()` so unauthenticated guests are rejected, and then only allows the ordering student (`resource.data.studentUid == request.auth.uid`), the stall owner (`resource.data.vendorOwnerUid == request.auth.uid`), or an admin (`isAdmin()`), stopping any other student from reading someone else's order. On `allow create`, `request.resource.data` inspects the incoming document to ensure a signed-in student can only place an order under their own `uid`, starting strictly with `status == 'Received'`, and with `vendorOwnerUid` matching the real stall owner from `vendorOwner(request.resource.data.vendorId)`. There are two `allow update` rules (Firestore treats multiple `allow` rules as an OR): the first lets only the stall owner (`resource.data.vendorOwnerUid == request.auth.uid`) update the document, and `.diff(resource.data).affectedKeys().hasOnly(['status'])` stops them from tampering with `total` or `items`. The second `allow update` lets only the ordering student change `pickupTime` (and nothing else via `hasOnly(['pickupTime'])`) while `resource.data.status == 'Received'`, stopping edits once the vendor moves the order to `Preparing`. Finally, `allow delete` restricts order cancellation to the ordering student and blocks deletion as soon as `status` is no longer `'Received'`.

**2. For `users`, `vendors`, `menu` and `orders`: who can read and who can write each one, according to your rules?**

| Path | Who can read | Who can write |
| :--- | :--- | :--- |
| `users/{uid}` | Only that user (`isUser(uid)`) or an `admin` | **Create**: that user with `role == 'student'`<br>**Update**: `admin`, or that user keeping `role` unchanged<br>**Delete**: `admin` only |
| `vendors/{vendorId}` | Public if `approved == true`; `admin` or the stall's `ownerUid` if pending | **Create**: `admin`, or signed-in user with own `ownerUid` and `approved == false`<br>**Update**: `admin`, or stall owner keeping `approved` and `ownerUid` unchanged<br>**Delete**: `admin` only |
| `vendors/{vendorId}/menu/{itemId}` | Everyone (`allow read: if true`) | Only `admin` or the parent stall's owner (`vendorOwner(vendorId) == request.auth.uid`) |
| `orders/{orderId}` | Signed-in `studentUid`, `vendorOwnerUid`, or `admin` | **Create**: signed-in student for self (`status == 'Received'`, valid `vendorOwnerUid`)<br>**Update**: `vendorOwnerUid` (`status` only) or `studentUid` (`pickupTime` only while `Received`)<br>**Delete**: `studentUid` only while `status == 'Received'` |

Separating `read`, `create`, `update`, and `delete` prevents privilege escalation at every collection level. Users cannot promote themselves to `admin` or `vendor` because `users/{uid}` blocks changing `role`, and students cannot self-approve stalls because `vendors/{vendorId}` forces `approved == false` on student creation and locks `approved` on owner updates. Menu items (including Personal Feature Digit 5 fields `special` and `specialEndsAt`) are publicly readable so shoppers can browse menus, while writes are restricted strictly to the verified stall owner or an admin. Orders are isolated to the student who placed them and the vendor fulfilling them, with field-level `diff()` checks ensuring each side can only modify their permitted field.

**3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?**
Hiding links in `Header.jsx` and wrapping `/dashboard` in `RoleRoute` only controls what React renders in the user's browser; it provides zero backend security. Because our React bundle and Firebase project configuration run client-side on the user's device, any signed-in student can open Browser DevTools (F12) and call `updateDoc(doc(db, 'vendors', 'kfc', 'menu', 'm1'), { price: 0.01 })` directly against Firestore, bypassing our React UI completely. What actually stops this attack is **`firestore.rules`**, which is evaluated on Google's servers for every single read and write request regardless of where the request originated. In our rules, `match /menu/{itemId}` enforces `allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);`, which looks up the parent stall's `ownerUid` on the server and rejects the student's `updateDoc()` call with `permission-denied`.

---

# Week 8 Reflection: Performance, Testing and Hosting

**1. List your tests (at least 3). For each: what it checks, and what bug it would catch.**
- `src/__tests__/validation.test.js` tests the pure `validateCheckout` function with valid orders, completely empty inputs, and out-of-hours pickup times (`23:15`). It catches regressions in checkout validation rules—such as accidentally changing the opening-hours boundary or allowing blank fields to submit without error messages.
- `src/__tests__/MenuItemCard.test.jsx` renders `MenuItemCard` in `jsdom` to verify that item names and two-decimal RM prices (`RM 7.50`) render, clicking `Add to cart` calls `onAdd` with the item object, and sold-out items disable the `Sold out` button. It catches UI regressions like broken price formatting, missing click wiring, or accidentally allowing customers to add unavailable items.
- `src/__tests__/ProtectedRoute.test.jsx` mocks `useAuth` and uses `MemoryRouter` to verify that unauthenticated guests visiting `/orders` are redirected to `/login` while signed-in users see the orders page. It catches broken route guards that could expose private pages or trap logged-in users in a redirect loop.
- `src/__tests__/features.test.js` uses Vitest fake timers (`vi.useFakeTimers()`) to test my Digit 5 `formatCountdown` function for 2 hours 5 minutes left, under 1 minute left, expired timestamps (`Ended`), and Firestore-style `Timestamp.toDate()` objects. It catches timezone/math mistakes, off-by-one expiry checks, or crashes when Firestore timestamps are passed in.

**2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.**
To deploy CampusEats, I first ran `npm run build` so Vite compiled the production bundle (baking `.env.local` Firebase keys into `dist/`) and split `DashboardPage`, `AdminPage`, and `SeedPage` into separate lazy chunks. I then configured `firebase.json` and `.firebaserc` for project `campuseats-2411425` (setting `"public": "dist"`, the SPA rewrite, and `"firestore": { "rules": "firestore.rules" }`) and ran `firebase deploy --only hosting,firestore:rules`, making the app live at `https://campuseats-2411425.web.app`. One key problem with deploying a React single-page app is that visiting a deep link like `/orders` or refreshing `/vendor/2411425-zafran-kitchen` causes the server to look for a literal `/orders` file and return a 404 error. I fixed this by adding `"rewrites": [{ "source": "**", "destination": "/index.html" }]` inside `firebase.json` so every non-file path serves `index.html` and lets React Router render the matching route.

**3. One decision from Weeks 5–8 you would make differently now, and why.**
Looking back across Weeks 5–8, I would extract pure business logic (like `validateCheckout` in `src/validation.js` and `formatCountdown` in `src/features.js`) into dedicated helper modules from the very beginning instead of writing them inline inside React components. Keeping validation inside `CheckoutForm.jsx` and duplicating `calculateRemaining` inside both `HomePage.jsx` and `SpecialBanner.jsx` made the components harder to test in isolation and risked inconsistent behavior between pages. Moving those rules into pure functions in Week 8 showed how much cleaner and faster unit testing becomes when logic has zero React or Firebase dependencies. Similarly, thinking about prop stability earlier—such as memoizing the mapped `items` array in `VendorPage.jsx` alongside `CartProvider` callbacks—would have prevented unnecessary card re-renders from the start.



