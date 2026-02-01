"use client";

import { LayoutDashboard, Users, GitCompare, CheckSquare, FileText, CreditCard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Clients",
    url: "/clients",
    icon: Users,
  },
  {
    title: "Reconcile",
    url: "/reconcile",
    icon: GitCompare,
  },
  {
    title: "IMS Actions",
    url: "/ims",
    icon: CheckSquare,
  },
  {
    title: "Your Plan",
    url: "/pricing",
    icon: CreditCard,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/subscription')
      .then(res => res.json())
      .then(data => {
        if (data.isFreeBeta) {
          setDaysRemaining(data.daysRemaining);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold px-4 py-6">
            TaxVig
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.title === "Your Plan" && daysRemaining !== null && (
                        <span className="ml-auto text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                          {daysRemaining}d
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      {daysRemaining !== null && daysRemaining <= 7 && (
        <SidebarFooter className="p-4">
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 text-sm">
            <p className="font-semibold text-primary mb-1">Free Beta Ending Soon!</p>
            <p className="text-xs text-muted-foreground">
              {daysRemaining} days remaining. Upgrade to continue.
            </p>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
