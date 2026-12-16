import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-line bg-gray-50 text-gray-500">
        <FileQuestion className="size-6" />
      </div>
      <h1 className="text-xl font-semibold text-gray-900">Page introuvable</h1>
      <p className="mt-1 max-w-sm text-sm text-gray-500">
        La ressource que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link href="/dashboard" className={buttonClasses("primary", "md", "mt-6")}>
        Retour au tableau de bord
      </Link>
    </div>
  );
}
