import type { ReactNode } from "react";

import { signOutAction } from "@/lib/auth/actions";

export function AdminBuilderShell({ children }: { children: ReactNode }) {
  return (
    <>
      <form action={signOutAction} className="fixed right-5 top-5 z-50">
        <button
          type="submit"
          className="min-h-10 rounded-full border border-white/12 bg-white/[0.08] px-4 text-sm font-black text-[#f8e6ff] shadow-[0_12px_34px_rgba(0,0,0,0.2)] outline-none backdrop-blur-xl transition hover:border-[#ff7bb2]/50 hover:text-white focus-visible:ring-4 focus-visible:ring-[#ff4f91]/35"
        >
          Sign out
        </button>
      </form>
      {children}
    </>
  );
}
