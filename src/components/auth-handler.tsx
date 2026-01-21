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
        // If on login/signup page, redirect away
        if (role === 'admin') {
          router.replace('/admin');
        } else {
          router.replace('/');
        }
        return;
      }

      if (role === 'admin' && !isAdminPage) {
        // router.replace('/admin');
      } else if (role === 'student' && isAdminPage) {
        router.replace('/');
      }

    } else {
      // User is not logged in
      if (isAdminPage) {
        router.replace('/login');
      }
    }
  }, [role, isLoading, user, router, pathname]);

  return null; // This component does not render anything
}
