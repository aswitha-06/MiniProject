'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, University, X, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { useUserRole } from '@/firebase/auth/use-user-role';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/companies', label: 'Companies' },
  { href: '/history', label: 'Placement History' },
  { href: '/about', label: 'About' },
];

export default function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, userProfile, role, isLoading } = useUserRole();
  const auth = useAuth();

  const handleLogout = () => {
    auth.signOut();
  };

  const NavLink = ({ href, label }: { href: string; label: string }) => (
    <Link
      href={href}
      onClick={() => setIsMobileMenuOpen(false)}
      className={cn(
        'transition-colors text-primary-foreground/80 hover:text-primary-foreground',
        pathname === href ? 'text-primary-foreground font-semibold' : ''
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-primary text-primary-foreground shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <University className="h-6 w-6" />
          <span className="text-xl font-bold font-headline">
            PlaceArchive
          </span>
        </Link>

        <nav className="hidden items-center space-x-6 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
          {role === 'admin' && (
            <Link href="/companies" className={cn(
                'transition-colors text-primary-foreground/80 hover:text-primary-foreground',
                pathname.startsWith('/companies') ? 'text-primary-foreground font-semibold' : ''
              )}>Admin Dashboard</Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {isLoading ? (
            <div className="h-8 w-20 bg-primary-foreground/20 animate-pulse rounded-md" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photoURL ?? ''} alt={userProfile?.name ?? ''} />
                    <AvatarFallback>{userProfile?.name?.[0].toUpperCase() ?? user.email?.[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userProfile?.name ?? 'User'}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {userProfile && userProfile.role === 'student' && (
                  <>
                    <div className="px-2 py-1.5 text-sm">
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                            <p className="text-xs text-muted-foreground">Roll No:</p>
                            <p className="text-xs font-medium text-foreground text-right">{userProfile.rollNumber}</p>
                            <p className="text-xs text-muted-foreground">Branch:</p>
                            <p className="text-xs font-medium text-foreground text-right">{userProfile.branch}</p>
                            <p className="text-xs text-muted-foreground">Year:</p>
                            <p className="text-xs font-medium text-foreground text-right">{userProfile.year}</p>
                        </div>
                    </div>
                    <DropdownMenuSeparator />
                  </>
                )}
                {role === 'admin' && (
                  <DropdownMenuItem asChild>
                    <Link href="/companies">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="secondary" suppressHydrationWarning>
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>

        <div className="md:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-primary-foreground/10 focus-visible:bg-primary-foreground/10">
                <Menu />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full">
              <div className="flex flex-col space-y-6 p-6">
                <div className="flex items-center justify-between">
                   <Link href="/" className="flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                    <University className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold text-primary font-headline">
                      PlaceArchive
                    </span>
                  </Link>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <X />
                      <span className="sr-only">Close</span>
                    </Button>
                  </SheetTrigger>
                </div>
                <nav className="flex flex-col space-y-4 text-lg">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'transition-colors hover:text-primary',
                        pathname === link.href ? 'text-primary font-semibold' : 'text-foreground/60'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                  {role === 'admin' && (
                     <Link
                      href="/companies"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'transition-colors hover:text-primary',
                        pathname.startsWith('/companies') ? 'text-primary font-semibold' : 'text-foreground/60'
                      )}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </nav>
                 {user ? (
                   <Button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}>Logout</Button>
                 ) : (
                   <Button asChild>
                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
                  </Button>
                 )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
