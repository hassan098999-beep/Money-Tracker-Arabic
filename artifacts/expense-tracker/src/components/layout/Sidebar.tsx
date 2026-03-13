import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  PlusCircle, 
  ListOrdered, 
  PieChart, 
  Target, 
  FileText, 
  Search,
  Settings,
  Tags
} from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarHeader
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { title: "لوحة التحكم", url: "/", icon: LayoutDashboard },
  { title: "إضافة مصروف", url: "/add", icon: PlusCircle },
  { title: "سجل العمليات", url: "/transactions", icon: ListOrdered },
  { title: "الإحصائيات", url: "/statistics", icon: PieChart },
  { title: "إدارة الفئات", url: "/categories", icon: Tags },
  { title: "الميزانية", url: "/budget", icon: Target },
  { title: "التقارير", url: "/reports", icon: FileText },
  { title: "البحث الذكي", url: "/search", icon: Search },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar variant="sidebar" side="right" className="border-l-0 border-r border-border">
      <SidebarHeader className="p-4 border-b border-border mb-2">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
            <PieChart className="text-primary-foreground w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">مدير المصاريف</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title} className="py-5">
                      <Link href={item.url} className={cn(
                        "flex items-center gap-3 px-4 w-full transition-all duration-200 text-base rounded-lg",
                        isActive 
                          ? "bg-primary/10 text-primary font-semibold hover:bg-primary/15" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}>
                        <item.icon className={cn("w-5 h-5", isActive && "text-primary")} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
