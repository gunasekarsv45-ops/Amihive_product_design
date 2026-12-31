import React, { createContext, useContext } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import CustomerHeader from './CustomerHeader';
import MasterFooter from './MasterFooter';

export const CustomerLayoutContext = createContext(false);

export function useCustomerLayout() {
  return useContext(CustomerLayoutContext);
}

/**
 * CustomerLayout provides a persistent universal Header and Footer for all customer pages.
 * By keeping CustomerHeader and MasterFooter in this parent route, they remain mounted
 * and completely static across page navigations without re-rendering or flashing.
 */
export default function CustomerLayout() {
  const storedRole = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('amihive_auth') || 'null')?.role;
    } catch {
      return null;
    }
  })();

  const location = useLocation();
  const isAdmin = storedRole === 'ADMIN';
  const isAdminRoute = location.pathname.startsWith('/admin');

  // If accessed by an Admin on shared dynamic routes or admin error pages, bypass customer header/footer
  if (isAdmin || isAdminRoute) {
    return <Outlet />;
  }

  return (
    <div className="relative bg-[#F7F6F2] min-h-screen font-body-md text-[#171B1B] flex flex-col antialiased">
      {/* Universal persistent static header */}
      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
      />

      {/* Child routes: Nested CustomerHeaders / MasterFooters will self-suppress */}
      <CustomerLayoutContext.Provider value={true}>
        <div className="flex-1 w-full flex flex-col">
          <Outlet />
        </div>
      </CustomerLayoutContext.Provider>

      {/* Universal persistent static footer */}
      <MasterFooter className="!mt-0" theme="variant5" />
    </div>
  );
}
