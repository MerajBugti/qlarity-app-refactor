// app/layout.tsx  (NO "use client" here)
import "./globals.css";
import ClientShell from "./ClientShell";

export const metadata = {
  title: "Qlarity — USMLE Step 2 CK QBank",
  description: "Qlarity: Focused. Condensed. Effective.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900">
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
