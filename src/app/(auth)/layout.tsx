import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/" className="text-xs font-medium text-neutral-500 hover:text-neutral-900">
          ← Accueil
        </Link>
      </div>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center py-8">{children}</main>
    </div>
  );
}
