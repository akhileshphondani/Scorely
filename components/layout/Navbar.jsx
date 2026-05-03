'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { LogOut, User as UserIcon, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function Navbar() {
  const { user, clearUser } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    clearUser();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full
                       bg-white/80 dark:bg-[#060b14]/80
                       backdrop-blur-xl
                       border-b border-black/5 dark:border-white/5">
      {/* ✅ Full width — no max-w, just px padding */}
      <div className="w-full flex h-16 items-center justify-between gap-4 px-6">

        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl
                          bg-brand-accent shadow-lg shadow-brand-accent/30">
            <span className="text-sm font-black text-white">S</span>
          </div>
          <span className="text-lg font-black tracking-tight text-brand-primary">
            Scorely
          </span>
        </Link>

        {/* Search — desktop */}
        {user && (
          <div className="relative hidden flex-1 max-w-sm md:block">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/30" />
            <input
              type="text"
              placeholder="Search matches..."
              className="w-full rounded-xl border border-black/6 dark:border-white/6
                         bg-black/4 dark:bg-white/4
                         py-2 pl-9 pr-4 text-sm
                         text-foreground placeholder:text-foreground/35
                         outline-none focus:border-brand-accent/40 focus:ring-2 focus:ring-brand-accent/10
                         transition-all duration-200"
            />
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <ThemeToggle />

          {user ? (
            <>
              <nav className="hidden md:flex items-center gap-1">
                {[
                  { href: '/dashboard', label: 'Feed' },
                  { href: '/tracker',   label: 'Tracker' },
                  { href: '/results',   label: 'Results' },
                ].map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-foreground/60
                               hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground
                               transition-all duration-150"
                  >
                    {label}
                  </Link>
                ))}
              </nav>

              <div className="h-5 w-px bg-black/8 dark:bg-white/8 hidden md:block" />

              <Link
                href="/settings"
                className="flex h-8 w-8 items-center justify-center rounded-xl
                           bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10
                           transition-all duration-150 text-foreground/60 hover:text-foreground"
              >
                <UserIcon className="h-4 w-4" />
              </Link>

              <button
                onClick={handleLogout}
                className="flex h-8 w-8 items-center justify-center rounded-xl
                           bg-black/5 dark:bg-white/5 hover:bg-red-50 dark:hover:bg-red-500/10
                           transition-all duration-150 text-foreground/60 hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-xl px-4 py-1.5 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-brand-accent px-4 py-1.5 text-sm font-semibold text-white
                           shadow-md shadow-brand-accent/20
                           hover:bg-brand-accent/90 hover:shadow-lg hover:shadow-brand-accent/30
                           transition-all duration-200"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
