"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { AdminNav } from "@/features/auth/admin-nav";
import { signOut } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AdminChrome({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell min-h-svh bg-background text-foreground">
      <TooltipProvider>
        <SidebarProvider>
          <Sidebar>
            <SidebarHeader>
              <Link href="/admin" className="px-2 text-sm font-semibold">
                Collegiate Pool League
              </Link>
            </SidebarHeader>
            <SidebarContent>
              <AdminNav />
            </SidebarContent>
            <SidebarFooter>
              <form action={signOut}>
                <Button type="submit" variant="outline" className="w-full">
                  Sign out
                </Button>
              </form>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <header className="flex h-12 items-center gap-2 border-b px-4">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-4" />
              <span className="text-sm text-muted-foreground">Admin</span>
            </header>
            <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </div>
  );
}
