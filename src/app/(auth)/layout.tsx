import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#08030d] px-4 py-10 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,79,145,0.25),transparent_28%),radial-gradient(circle_at_82%_28%,rgba(164,96,255,0.18),transparent_30%),radial-gradient(circle_at_48%_95%,rgba(255,190,77,0.16),transparent_34%)]" />
      <div className="absolute left-[12%] top-[16%] size-2 rounded-full bg-[#ffe66b] shadow-[0_0_22px_9px_rgba(255,230,107,0.35)]" />
      <div className="absolute right-[18%] top-[24%] size-1.5 rounded-full bg-[#ffe66b] shadow-[0_0_18px_8px_rgba(255,230,107,0.28)]" />
      <div className="absolute bottom-[18%] left-[22%] size-1.5 rounded-full bg-[#ff7bb2] shadow-[0_0_18px_8px_rgba(255,123,178,0.22)]" />
      {children}
    </main>
  );
}
