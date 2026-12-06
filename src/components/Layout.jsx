import { Suspense } from 'react';
import { Outlet } from 'react-router';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { Loading } from './Status.jsx';

export default function Layout() {
  return (
    <div className="app-container">
      <Header />
      <main className="container content-container">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
