"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";

// Shell layout admin: sidebar tetap di desktop, drawer di mobile
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar Desktop */}
      <div className="hidden lg:block lg:w-[260px] lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <AdminSidebar />
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[260px] transform transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <AdminSidebar onClose={() => setMobileOpen(false)} />
      </div>

      {/* Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Mobile */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-white px-4 lg:hidden shrink-0">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-brand-navy hover:bg-brand-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-serif text-sm font-bold text-brand-navy leading-tight">
              Dauroh Ilmiah Kalbar
            </h1>
            <p className="text-[10px] text-muted-foreground leading-tight">
              Dashboard Admin
            </p>
          </div>
        </header>

        <main className="flex flex-col flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
