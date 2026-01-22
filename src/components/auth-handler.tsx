'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUserRole } from '@/firebase/auth/use-user-role';

export function AuthHandler() {
  const { role, isLoading, user } = useUserRole();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return; // Wait until user and role are loaded

    const isAdminPage = pathname.startsWith('/admin');
    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (user) {
      // User is logged in
      if (isAuthPage) {
        // If on login/signup page, redirect to home page.
        // Admins will see their controls on the relevant pages.
        router.replace('/');
        return;
      }
      
      // If a student tries to access an admin page, redirect them.
      if (role === 'student' && isAdminPage) {
        router.replace('/');
      }

    } else {
      // User is not logged in
      // If an unauthenticated user tries to access admin, send to login
      if (isAdminPage) {
        router.replace('/login');
      }
    }
  }, [role, isLoading, user, router, pathname]);

  return null; // This component does not render anything
}
