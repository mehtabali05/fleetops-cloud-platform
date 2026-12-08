import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { BiSolidBell } from "react-icons/bi";
import icon from "/images/logo.png";

import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { FaCartShopping, FaChevronDown } from "react-icons/fa6";
import { useSession } from "@/hooks/usesession";
import { useMySettingsProfile } from "@/hooks/useBranchSettingQueries";
import { useNotifications } from "@/hooks/use-notifications";

interface NavbarDashboardProps {
  userType: "admin" | "user";
}

export const NavbarDashboard = ({ userType }: NavbarDashboardProps) => {
  const { data: session } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = session?.user?.role;
  const { data: myProfile } = useMySettingsProfile();
  const { unreadCount } = useNotifications();

  let pageTitle = "Dashboard";
  let pageDescription = "Welcome back!";
  let notificationPath = "/user/notifications";

  // Dynamic Search placeholder Logic
  const getSearchPlaceholder = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "Search branches, rentals, services...";
      case "/branch-management":
        return "Search by branch name or location...";
      case "/rental-management":
        return "Search rental by customer or rental ID or branch...";
      case "/branch/rental-management":
        return "Search rental by customer or rental ID...";
      case "/services-management":
        return "Search by RV type, or technician, or branch...";
      case "/branch/services-management":
        return "Search service by RV type, or technician...";
      case "/sales-management":
      case "/branch/sales-management":
        return "Search RV by name, category or status";
      case "/parts-inventory":
      case "/branch/parts-inventory":
        return "Search by part name, or category...";
      case "/user-management":
        return "Search users...";
      case "/roles-permissions":
        return "Search users...";
      case "/branch/technicians":
        return "Search technician by name, or category ...";
      case "/branch/customers":
        return "Search customer by name, or category...";
      default:
        return "Search everything...";
    }
  };

  const adminPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "Dashboard";
      case "/branch-management":
        return "Branch Management";
      case "/create-branch":
        return "Create Branch";
      case "/rental-management":
        return "Rental Management";
      case "/services-management":
        return "Services Management";
      case "/sales-management":
        return "Sales Management";
      case "/parts-inventory":
        return "Parts Inventory";
      case "/report-analytics":
        return "Report & Analytics";
      case "/user-management":
        return "User Management";
      case "/roles-permissions":
        return "Role & Permissions";
      case "/settings":
        return "Settings";
      default:
        return "Dashboard";
    }
  };

  const adminPageDescription = (pathname: string) => {
    switch (pathname) {
      case "/":
        return "Welcome back! Here's what's happening across your franchise network.";
      case "/branch-management":
        return "Manage and monitor all franchise locations";
      case "/create-branch":
        return "Create a new franchise location and configure its capabilities";
      case "/rental-management":
        return "Monitor and manage all RV rentals across branches";
      case "/services-management":
        return "Monitor maintenance, repairs, and technician activity across all branches";
      case "/sales-management":
        return "Monitor maintenance, repairs, and technician activity across all branches";
      case "/parts-inventory":
        return "Monitor RV parts inventory, supplier details, and branch-wise sales performance";
      case "/report analytics":
        return "Monitor RV parts inventory, supplier details, and branch-wise sales performanceMonitor RV parts inventory, supplier details, and branch-wise sales performance";
      case "/user-management":
        return "Manage all system users, roles, and access levels";
      case "/roles-permissions":
        return "Manage all system users, roles, and access levels";
      case "/settings":
        return "Manage your branch and personal preference";
      default:
        return "Welcome back! Here's what's happening across your franchise network.";
    }
  };

  const branchPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/branch/dashboard":
        return "Branch Dashboard";
      case "/branch/rental-management":
        return "Rental Management";
      case "/branch/services-management":
        return "Services & Management";
      case "/branch/sales-management":
        return "Sales Management";
      case "/branch/parts-inventory":
        return "Parts Inventory";
      case "/branch/technicians":
        return "Technicians";
      case "/branch/customers":
        return "Customers";
      case "/branch/reports":
        return "Report & Analytics";
      case "/branch/settings":
        return "Settings";
      default:
        return "Dashboard";
    }
  };

  const branchPageDescription = (pathname: string) => {
    switch (pathname) {
      case "/branch/dashboard":
        return "Overview of your branch operations";
      case "/branch/rental-management":
        return "Monitor and manage all RV rentals across branches";
      case "/branch/services-management":
        return "Monitor maintenance, repairs, and technician activity across all branches";
      case "/branch/sales-management":
        return "Monitor maintenance, repairs, and technician activity for your branch";
      case "/branch/parts-inventory":
        return "Monitor RV parts inventory, supplier details, and sales performance";
      case "/branch/technicians":
        return "Manage your branch technicians";
      case "/branch/customers":
        return "Manage your branch customers";
      case "/branch/reports":
        return "San Diego Branch Performance Overview";
      case "/branch/settings":
        return "Manage your branch and personal preferences";
      default:
        return "Overview of your branch operations";
    }
  };

  const technicianPageDescription = (pathname: string) => {
    switch (pathname) {
      case "/technician/dashboard":
        return "Your daily service and maintenance tasks.";
      case "/technician/jobs":
        return "All active jobs assigned to you";
      case "/technician/parts":
        return "Manage and track your parts requests";
      case "/technician/clockinout":
        return "Track your work hours and shifts";
      case "/technician/settings":
        return "Manage your profile and preferences";
      default:
        return "Your daily service and maintenance tasks."
    }
  };

  const technicianPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/technician/dashboard":
        return "Technician Dashboard";
      case "/technician/jobs":
        return "My Jobs";
      case "/technician/parts":
        return "Parts Requests";
      case "/technician/clockinout":
        return "Clock-In/Clock-Out";
      case "/technician/settings":
        return "Settings";
      default:
        return "Technician Dashboard";
    }
  }


  const userPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/user/dashboard":
        return "Customer Dashboard";
      case "/user/rental-history":
        return "Rental History";
      case "/user/services":
        return "Service Tracking";
      case "/user/payment-invoice":
        return "Payment & Invoices";
      case "/user/parts-catelog":
        return "Parts Catalog";
      case "/user/notifications":
        return "Notifications";
      case "/user/settings":
        return "Settings";
      default:
        return "Customer Dashboard"
    }
  };

  const userPageDescription = (pathname: string) => {
    switch (pathname) {
      case "/user/dashboard":
        return "Here's what's happening with your RV rentals and services";
      case "/user/rental-history":
        return "iew all your past and upcoming rentals";
      case "/user/services":
        return "Track repair and maintenance requests for your RVs";
      case "/user/payment-invoice":
        return "Manage your invoices and payment history";
      case "/user/parts-catelog":
        return "Browse and order replacement parts for your RV";
      case "/user/notifications":
        return "Stay updated on your rentals, services, and payments";
      case "/user/settings":
        return "Manage your branch and personal preferences";
      default:
        return "Here's what's happening with your RV rentals and services"
    }
  };


  if (role === "technician") {
    pageTitle = technicianPageTitle(location.pathname) || "Technician Dashboard";
    pageDescription = technicianPageDescription(location.pathname);
    notificationPath = "/technician/notifications";
  } else if (role === "admin") {
    pageTitle = adminPageTitle(location.pathname) || "Dashboard";
    pageDescription = adminPageDescription(location.pathname);
    notificationPath = "/notifications";
  } else if (role === "manager") {
    pageTitle = branchPageTitle(location.pathname) || "Branch Dashboard";
    pageDescription = branchPageDescription(location.pathname);
    notificationPath = "/branch/notifications";
  } else {
    pageTitle = userPageTitle(location.pathname) || "Customer Dashboard";
    pageDescription = userPageDescription(location.pathname);
    notificationPath = "/user/notifications";
  }

  // Inside the component return:
  const searchPlaceholder = getSearchPlaceholder(location.pathname);

  const [searchValue, setSearchValue] = useState(
    searchParams.get("search") || "",
  );

  const allowedPaths = [
    "/user/customer-management",
    "/admin/customer-management",
    "/admin/store-management",
    "/branch-management",
    "/rental-management",
    "/branch/rental-management",
    "/services-management",
    "/branch/services-management",
    "/sales-management",
    "/branch/sales-management",
    "/parts-inventory",
    "/branch/parts-inventory",
    "/user-management",
    "/branch/technicians",
    "/branch/customers",
  ];

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (allowedPaths.includes(location.pathname)) {
        const params = new URLSearchParams(searchParams);
        if (searchValue) {
          params.set("search", searchValue);
        } else {
          params.delete("search");
        }

        const newSearch = params.toString();
        const currentSearch = searchParams.toString();

        if (newSearch !== currentSearch) {
          navigate(`${location.pathname}${newSearch ? `?${newSearch}` : ""}`, {
            replace: true,
          });
        }
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchValue, location.pathname, navigate, searchParams]);

  return (
    <header className="flex items-center justify-between rounded-xl bg-card p-4 shadow-sm bg-white max-sm:flex-col max-sm:items-start max-sm:space-y-3 ">
      <div className="w-[300px]">
        <div className="flex gap-x-2 items-center">
          <h1 className="text-lg font-semibold">{pageTitle}</h1>
          {/*<img src={waveIcon} alt="wave-icon" className="w-6 h-6" />*/}
        </div>
        {/*<p className="text-xs text-muted-foreground">{session?.user.email}</p>*/}
        <p className="text-sm text-muted-foreground">
          {pageDescription}
        </p>
      </div>

      {/*{allowedPaths.includes(location.pathname) && (*/}
      {location.pathname == "/branch/reports" || location.pathname == "/branch/dashboard" || location.pathname == "/" || location.pathname == "/report-analytics" || location.pathname == "/settings" || location.pathname == "/branch/settings" || location.pathname == "/create-branch" || location.pathname == "/roles-permissions" || userType === "user" ? "" :
        (

          <div className="relative w-full max-w-lg mx-4 max-sm:mx-1">
            <Search
              className="absolute text-web-grey left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={20}
            />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-10 py-5 max-sm:py-3 max-sm:text-xs bg-rv-searchbar border-web-grey rounded-lg border-none  focus:border-blue-500 focus:bg-white "
            />
          </div>
        )}
      {/*)}*/}

      {/* Right side: Action Icons */}
      <div className="flex items-center gap-2">
        {session?.user?.role === "user" ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            className="relative"
          >
            {session?.user?.role === "user" && <Link to="/user/cart">
              <FaCartShopping className="size-5" />
              <span className="absolute top-0 text-red-500 left-2 h-2 w-2 rounded-full" >{0}</span>
            </Link>}
            <Link to={notificationPath}>
              <BiSolidBell className="size-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          </Button>
        ) :
          (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            >
              <Link to={notificationPath}>
                <BiSolidBell className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            </Button>
          )}

        <div className="flex items-center gap-x-2 pr-2 ">
          <Button
            size="icon"
            aria-label="App"
            className="bg-gray-600 w-12 h-12  hover:bg-gray-700 rounded-full"
          >
            <img
              src={session?.user?.image || icon}
              alt="Company Logo Icon"
              className=" w-full h-full object-cover rounded-full"
            />
          </Button>
          <div>
            <p className="font-medium text-md ">{myProfile?.fullName || session?.user?.name || "User"}</p>
            <p className="text-xs text-rvgray">{session?.user?.email || "email not found"}</p>
          </div>
          <FaChevronDown className="w-3 h-3" />
        </div>
      </div>
    </header>
  );
};
