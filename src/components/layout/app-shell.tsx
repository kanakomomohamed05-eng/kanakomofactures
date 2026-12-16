"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronsUpDown,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/badge";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Logo } from "./logo";

const mainNav = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/invoices", label: "Factures", icon: FileText },
  { href: "/clients", label: "Clients", icon: Users },
];

const secondaryNav = [
  { href: "/admin", label: "Administration", icon: ShieldCheck },
  { href: "/support", label: "Aide et support", icon: LifeBuoy },
  { href: "/settings", label: "Paramètres", icon: Settings },
];

interface ShellUser {
  fullName: string;
  email: string;
  organizationName: string;
}

function NavLink({ href, label, icon: Icon, onNavigate }: (typeof mainNav)[number] & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex w-full min-w-0 items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "border-line bg-white text-neutral-900"
          : "border-transparent text-neutral-600 hover:bg-neutral-200/50 hover:text-neutral-900",
      )}
    >
      <Icon className={cn("size-[18px] shrink-0", active ? "text-neutral-900" : "text-neutral-500")} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarSearch({ onSubmitDone }: { onSubmitDone?: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = ref.current?.value.trim();
        router.push(q ? `/invoices?q=${encodeURIComponent(q)}` : "/invoices");
        onSubmitDone?.();
      }}
      className="group flex h-9 w-full min-w-0 items-center rounded-lg border border-line bg-white px-3 transition-colors duration-200 focus-within:border-neutral-900"
    >
      <Search className="mr-2 size-4 shrink-0 text-neutral-400 transition-all duration-200 ease-out group-focus-within:-rotate-12 group-focus-within:scale-110 group-focus-within:text-neutral-900" />
      <input
        ref={ref}
        type="search"
        aria-label="Rechercher une facture ou un client"
        placeholder="Rechercher"
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
      />
      <kbd className="ml-2 hidden shrink-0 whitespace-nowrap rounded border border-line bg-neutral-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-neutral-500 transition-colors group-focus-within:border-neutral-300 group-focus-within:text-neutral-700 lg:inline-block">
        ⌘K
      </kbd>
    </form>
  );
}

function SidebarContent({
  user,
  onNavigate,
  onClose,
}: {
  user: ShellUser;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) {
      window.location.assign("/login");
      return;
    }
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      onNavigate?.();
      window.location.assign("/login");
    } catch {
      toast.error("Erreur lors de la déconnexion");
      setSigningOut(false);
    }
  };

  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 overflow-y-auto overflow-x-hidden px-4 py-4 lg:py-5">
      <div className="flex items-center justify-between gap-2">
        <Link href="/dashboard" onClick={onNavigate} className="min-w-0 px-0.5">
          <Logo />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-neutral-900"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <SidebarSearch onSubmitDone={onNavigate} />

      <nav aria-label="Navigation principale" className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Menu</p>
        {mainNav.map((item) => (
          <NavLink key={item.href} {...item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
        {secondaryNav.map((item) => (
          <NavLink key={item.href} {...item} onNavigate={onNavigate} />
        ))}

        <Link
          href="/settings"
          onClick={onNavigate}
          className="mt-3 flex w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-white p-2.5 transition-colors hover:bg-neutral-50"
        >
          <Avatar name={user.fullName} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-neutral-900">{user.fullName}</span>
            <span className="block truncate text-xs text-neutral-500">{user.organizationName}</span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-neutral-400" />
        </Link>

        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="mt-1 flex w-full min-w-0 items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-200/50 hover:text-neutral-900 disabled:opacity-50"
        >
          <LogOut className="size-[18px] shrink-0 text-neutral-500" />
          <span className="truncate">{signingOut ? "Déconnexion…" : "Déconnexion"}</span>
        </button>
      </div>
    </div>
  );
}

export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas lg:flex">
      {/* Desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
        <SidebarContent user={user} />
      </aside>

      {/* Mobile top bar */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-canvas/95 px-3 backdrop-blur sm:px-4 lg:hidden">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            href="/invoices/new"
            aria-label="Nouvelle facture"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-neutral-900 px-3 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <Plus className="size-4" />
            <span>Facture</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
            className="flex size-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu de navigation">
          <div className="absolute inset-0 bg-neutral-900/25 backdrop-blur-[1px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(85vw,18rem)] max-w-full flex-col border-r border-line bg-canvas">
            <SidebarContent user={user} onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 pb-24 lg:py-3 lg:pr-3 lg:pb-3">
        <div className="min-h-[calc(100dvh-3.5rem)] bg-white lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-xl lg:border lg:border-line print:min-h-0 print:border-0">
          {children}
        </div>
      </main>

      {/* Mobile bottom tab bar with iPhone safe-area inset */}
      <nav
        aria-label="Navigation mobile"
        className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-line bg-white/95 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
      >
        {[...mainNav, secondaryNav[2]!].map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-medium transition-colors",
                active ? "text-neutral-900" : "text-neutral-500",
              )}
            >
              <Icon className="size-5 shrink-0" />
              <span className="max-w-full truncate">{label === "Tableau de bord" ? "Accueil" : label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
