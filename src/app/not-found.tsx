import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
        Gift not found
      </p>

      <h1 className="mt-4 text-4xl font-bold">
        This surprise is unavailable
      </h1>

      <p className="mt-4 max-w-md text-muted-foreground">
        The link may be incorrect, expired, unpublished or no longer active.
      </p>

      <Link className={buttonVariants({ className: "mt-7" })} href="/">
        Return home
      </Link>
    </main>
  );
}
