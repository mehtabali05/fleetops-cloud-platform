import {
  Paperclip,
  Settings,
  User,
  Shield,
  Users,
  Box,
  Briefcase,
  Clock,
  Package,
  History,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "./ui/sidebar";

import { RiLogoutBoxFill } from "react-icons/ri";
import { PiDotsNineBold } from "react-icons/pi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaBuilding, FaCartShopping, FaTruck } from "react-icons/fa6";
import { HiDocumentReport } from "react-icons/hi";
import logo from "/images/logo.png";
import { TbLayoutDashboardFilled } from "react-icons/tb";
import { IoSettings } from "react-icons/io5";
import Services from "/icon/services.svg";
import { BiSolidBell } from "react-icons/bi";
import { useHasPermission } from "@/hooks/useHasPermission";

/* --- TypeScript Interfaces --- */

interface SidebarItem {
  title: string;
  url: string;
  // This type handles Lucide icons, React Icons components, and SVG string paths
  icon: React.ElementType | string;
  subItems?: SidebarItem[];
}

interface AppSidebarProps {
  role: "admin" | "manager" | "technician" | "customer";
}

export function AppSidebar({ role }: AppSidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const { state } = useSidebar();

  const branchOtherItems: SidebarItem[] = [
    {
      title: "Reports & Analytics",
      url: "/branch/reports",
      icon: HiDocumentReport,
    },
    {
      title: "Settings",
      url: "/branch/settings",
      icon: Settings,
      permission: { section: "settings", action: "access" }
    },
  ].filter(item => !item.permission || hasPermission(item.permission.section, item.permission.action));

  const branchMainItems: SidebarItem[] = [
    {
      title: "Dashboard",
      url: "/branch/dashboard",
      icon: TbLayoutDashboardFilled,
    },
    {
      title: "Rentals",
      url: "/branch/rental-management",
      icon: FaTruck,
      permission: { section: "rentals", action: "view" }
    },
    {
      title: "Services & Maintenance",
      url: "/branch/services-management",
      icon: Services,
      permission: { section: "services", action: "view" }
    },
    {
      title: "RV Sales",
      url: "/branch/sales-management",
      icon: FaCartShopping,
      permission: { section: "rv_sales", action: "view" }
    },
    {
      title: "Parts Inventory",
      url: "/branch/parts-inventory",
      icon: Box,
      permission: { section: "parts", action: "view" }
    },
    {
      title: "Technicians",
      url: "/branch/technicians",
      icon: Users,
      permission: { section: "users", action: "view" }
    },
    {
      title: "Customers",
      url: "/branch/customers",
      icon: User,
      permission: { section: "users", action: "view" }
    },
  ].filter(item => !item.permission || hasPermission(item.permission.section, item.permission.action));

  const userMenuItems: SidebarItem[] = [
    {
      title: "Dashboard",
      url: "/",
      icon: TbLayoutDashboardFilled,
    },
    {
      title: "Branch Management",
      url: "/branch-management",
      icon: FaBuilding,
    },
    {
      title: "Rentals",
      url: "/rental-management",
      icon: FaTruck,
    },
    {
      title: "Services & Management",
      url: "/services-management",
      icon: Services,
    },
    {
      title: "RV Sales",
      url: "/sales-management",
      icon: FaCartShopping,
    },
    {
      title: "Parts Inventory",
      url: "/parts-inventory",
      icon: Paperclip,
    },
  ];

  const userSecondaryMenuItems: SidebarItem[] = [
    {
      title: "User Management",
      url: "/user-management",
      icon: User,
      subItems: [
        {
          title: "Roles & Permissions",
          url: "/roles-permissions",
          icon: Shield,
        },
      ],
    },
    { title: "Settings", url: "/settings", icon: IoSettings },
  ];

  const userSecondMenuItems: SidebarItem[] = [
    {
      title: "Reports & Analytics",
      url: "/report-analytics",
      icon: HiDocumentReport,
    },
  ];

  const technicianMainItems: SidebarItem[] = [
    {
      title: "My Jobs",
      url: "/technician/dashboard",
      icon: Briefcase,
    },
    {
      title: "Job History",
      url: "/technician/jobs",
      icon: History,
    },
    {
      title: "Parts Request",
      url: "/technician/parts",
      icon: Package,
      permission: { section: "parts_requests", action: "view" }
    },
    {
      title: "Clock in/Clock out",
      url: "/technician/clockinout",
      icon: Clock,
    },
  ].filter(item => !item.permission || hasPermission(item.permission.section, item.permission.action));

  const technicianOtherItems: SidebarItem[] = [
    {
      title: "Settings",
      url: "/technician/settings",
      icon: Settings,
      permission: { section: "settings", action: "access" }
    }
  ].filter(item => !item.permission || hasPermission(item.permission.section, item.permission.action));

  const customerMainMenuItems: SidebarItem[] = [
    {
      title: "Dashboard",
      url: "/user/dashboard",
      icon: TbLayoutDashboardFilled,
    },
    {
      title: "Rental History",
      url: "/user/rental-history",
      icon: FaTruck,
    },
    {
      title: "Services Tracking",
      url: "/user/services",
      icon: Services,
    },
    {
      title: "Parts Catalog",
      url: "/user/parts-catelog",
      icon: FaCartShopping,
    },
  ];

  const customerOtherMenuItems: SidebarItem[] = [
    {
      title: "Notifications",
      url: "/user/notifications",
      icon: BiSolidBell,
    },
    { title: "Settings", url: "/user/settings", icon: IoSettings },
  ];

  /* --- Helper Functions --- */

  const renderMenuItems = (items: SidebarItem[]) => {
    return items.map((item) => {
      const isActive = pathname === item.url;
      const Icon = item.icon;

      return (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={isActive}
            className={`hover:bg-white hover:text-rv-cgreen flex items-center gap-3
            ${isActive ? "bg-white !text-black" : "text-rv-cgreen"}`}
          >
            <Link to={item.url} className="flex gap-3">
              {typeof Icon === "string" ? (
                <img src={Icon} alt="" className="size-4 shrink-0" />
              ) : (
                <Icon className="size-4 shrink-0" />
              )}
              <span className="block md:hidden">{item.title}</span>
              {state === "expanded" && (
                <span className="hidden md:block">{item.title}</span>
              )}
            </Link>
          </SidebarMenuButton>

          {/* Render sub-menu items if they exist and sidebar is expanded */}
          {item.subItems && state === "expanded" && (
            <div className="ml-6 mt-1 space-y-1">
              {item.subItems.map((subItem) => {
                const isSubActive = pathname === subItem.url;
                const SubIcon = subItem.icon;
                return (
                  <SidebarMenuItem key={subItem.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isSubActive}
                      className={`hover:bg-slate-100 hover:text-rv-cgreen text-xs pl-4 pr-2 py-1 rounded-xl
                      ${isSubActive
                          ? "bg-slate-100 !text-rv-cgreen font-medium"
                          : "text-slate-500"
                        }`}
                    >
                      <Link
                        to={subItem.url}
                        className="flex items-center gap-2 w-full"
                      >
                        {typeof SubIcon === "string" ? (
                          <img
                            src={SubIcon}
                            alt=""
                            className="size-3 shrink-0"
                          />
                        ) : (
                          <SubIcon className="size-3 shrink-0" />
                        )}
                        <span>{subItem.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </div>
          )}
        </SidebarMenuItem>
      );
    });
  };

  const handleLogout = async () => {
    try {
      navigate("/signin");
    } catch (error) {
      toast.error("Error logging out");
      console.error("Error logging out:", error);
    }
  };

  return (
    <Sidebar
      collapsible="icon"
      className="bg-linear-to-b from-rv-sidebar-darkblue via-rv-sidebar-darkblue to-rv-sidebar-lightblue overflow-clip no-scrollbar text-white"
    >
      <SidebarHeader className="p-4">
        <div className="relative flex items-center pl-5 mb-3">
          <SidebarTrigger className="absolute cursor-pointer top-0 right-0" />
        </div>
        <div className="flex items-center mx-auto gap-3 mt-6">
          {state === "expanded" ? (
            <img src={logo} alt="Logo" className="h-32" />
          ) : (
            <img src={logo} alt="Logo Icon" className="h-4" />
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 no-scrollbar">
        {role === "admin" && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                MAIN
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderMenuItems(userMenuItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                INSIGHTS
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(userSecondMenuItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="px-4 text-2xl text-blue-300">
                <PiDotsNineBold />
              </SidebarGroupLabel>
              <p className="text-xs text-rv-sidebar-green">ADMIN</p>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(userSecondaryMenuItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
        {role === "manager" && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                MAIN
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderMenuItems(branchMainItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                OTHERS
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(branchOtherItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {/* <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                ADMIN
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(userSecondaryMenuItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup> */}
          </>
        )}
        {role === "technician" && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                MAIN
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderMenuItems(technicianMainItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                OTHERS
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(technicianOtherItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
        {role === "customer" && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                MAIN
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderMenuItems(customerMainMenuItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-normal text-rv-sidebar-green">
                OTHERS
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderMenuItems(customerOtherMenuItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="bg-rv-red py-5 cursor-pointer mb-4 text-white hover:bg-red-500 hover:text-white"
              onClick={handleLogout}
            >
              <RiLogoutBoxFill />
              {state === "expanded" && <span>Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}