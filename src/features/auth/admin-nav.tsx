"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Users } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const links = [
  { href: "/admin/universities", label: "Universities", icon: GraduationCap },
  { href: "/admin/players", label: "Players", icon: Users },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Manage</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <SidebarMenuItem key={link.href}>
                <SidebarMenuButton
                  isActive={active}
                  render={<Link href={link.href} />}
                >
                  <Icon />
                  <span>{link.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
