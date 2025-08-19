// app/ClientShell.tsx
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { hasUser, getUser } from "@/components/userLocal";

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuth = pathname === "/auth";
  const isTestRun = pathname.startsWith("/test/run");

  useEffect(() => {
    if (!isAuth && !hasUser()) router.replace("/auth");
  }, [isAuth, router]);

  // Test window: full screen, no sidebar/header
  if (isTestRun) {
    return <div className="h-screen flex flex-col bg-gray-100">{children}</div>;
  }

  // Auth page: no chrome
  if (isAuth) {
    return <div className="min-h-screen">{children}</div>;
  }

  // Default app chrome
  return (
    <div className="flex h-screen">
      <aside className="hidden md:flex w-64 bg-white shadow-md p-5 flex-col">
        <h1 className="text-2xl font-extrabold text-blue-600 mb-8">
          Q<span className="text-gray-800">larity</span>
        </h1>
        <nav className="space-y-3 text-gray-700">
          <Link href="/" className="hover:text-blue-600 block">Dashboard</Link>
          <Link href="/test/new" className="hover:text-blue-600 block">Create Test</Link>
          <Link href="/review" className="hover:text-blue-600 block">Review</Link>
          <Link href="/progress" className="hover:text-blue-600 block">Progress</Link>
          <Link href="/library" className="hover:text-blue-600 block">Library</Link>
          <Link href="/admin/users" className="hover:text-blue-600 block">Admin</Link>
        </nav>
        <div className="mt-auto text-xs text-gray-400">
          Signed in as <strong>{getUser()?.name ?? "—"}</strong>
          <div>© {new Date().getFullYear()} Qlarity</div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <span className="font-semibold">Qlarity — USMLE Step 2 CK</span>
        </header>
        <div className="p-6 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
