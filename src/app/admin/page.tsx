import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminHomePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin home</h1>
        <p className="text-muted-foreground">
          Manage universities and players for the league.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/universities" className={cn(buttonVariants())}>
          Universities
        </Link>
        <Link
          href="/admin/players"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Players
        </Link>
      </div>
    </div>
  );
}
