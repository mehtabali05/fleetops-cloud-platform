import { SidebarProvider} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { NavbarDashboard } from "@/components/navbardashboard";
// import { useLocation } from "react-router-dom";
import { useSession } from "@/hooks/usesession";

export default function Layout({ children }: { children?: React.ReactNode }) {
  // const { pathname } = useLocation();
  const { data: session } = useSession();

  // const role = session?.user?.role || "user";

  const role = (session?.user?.role === "user" ? "customer" : session?.user?.role || "customer") as "admin" | "manager" | "technician" | "customer";

  // const userType = pathname.startsWith("/admin") ? "admin" : "user";

  return (
    <SidebarProvider>
      <AppSidebar role={role} />
      <div className="flex flex-1 flex-col p-4 bg-web-grey overflow-x-hidden">
        <NavbarDashboard userType={(role === "admin" || role === "manager") ? "admin": "user"} />
        <main className="mt-4 flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
}
