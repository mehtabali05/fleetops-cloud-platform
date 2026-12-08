import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { useUpdateRolePermissions } from "@/hooks/useRolePermissions";
import { Button } from "../ui/button";
import { IoMdSave } from "react-icons/io";
import { toast } from "react-hot-toast";

// Mock data to match the image structure
const ROLES = [
  {
    id: "manager",
    title: "Manager",
    description: "Manage daily operations",
    badge: "Manager",
    badgeStyle: "text-sky-600 bg-sky-100 hover:bg-sky-100",
  },
  {
    id: "technician",
    title: "Technician",
    description: "Service and maintenance",
    badge: "Technician",
    badgeStyle: "text-green-600 bg-green-100 hover:bg-green-100",
  },
];

const PERMISSION_SECTIONS = [
  {
    key: "rentals",
    title: "Rentals",
    items: ["view", "create", "edit", "delete"],
    roles: ["manager"],
  },
  {
    key: "services",
    title: "Services",
    items: ["view", "create", "edit", "delete"],
    roles: ["manager"],
  },
  {
    key: "rv_sales",
    title: "RV Sales",
    items: ["view", "create", "edit", "delete"],
    roles: ["manager"],
  },
  {
    key: "parts",
    title: "Parts",
    items: ["view", "create", "edit", "delete"],
    roles: ["manager"],
  },
  {
    key: "users",
    title: "Users",
    items: ["view", "create", "edit", "delete"],
    roles: ["manager"],
  },
  {
    key: "parts_requests",
    title: "Parts Requests",
    items: ["view", "create", "edit", "delete"],
    roles: ["technician"],
  },
];

export const RolesAndPermissionsContent = () => {

  const [selectedRole, setSelectedRole] = useState<string>("manager");
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});

  // ✅ Fetch
  const { data } = useRolePermissions(selectedRole);
  const updateMutation = useUpdateRolePermissions();

  // ✅ Sync API → state
  useEffect(() => {
    if (data?.permissions) {
      setPermissions(data.permissions);
    }
  }, [data]);

  // ✅ Toggle (NOW USED → no warning)
  const togglePermission = (section: string, action: string) => {
    setPermissions((prev) => {
      const current = prev[section] || [];

      return {
        ...prev,
        [section]: current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action],
      };
    });
  };

  const handleSave = () => {
    updateMutation.mutate({
      role: selectedRole,
      permissions,
    }, {
      onSuccess: () => {
        toast.success("Permissions updated successfully");
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || "Failed to update permissions";
        toast.error(Array.isArray(message) ? message[0] : message);
      },
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mt-8">
      {/* Header Bar */}
      <div className="bg-[#FAF9FE] px-6 py-4 border-b border-gray-100 grid grid-cols-12 gap-8">
        <h3 className="col-span-4 font-bold text-slate-700">Roles</h3>
        <h3 className="col-span-8 font-bold text-slate-700">
          Permissions for {selectedRole}
        </h3>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Column: Roles List */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex flex-col gap-3">
            {ROLES.map((role) => (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  "p-4 rounded-xl cursor-pointer transition-all border",
                  selectedRole === role.id
                    ? "bg-sky-50 border-sky-200 shadow-sm"
                    : "bg-gray-50 border-transparent hover:bg-gray-100"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4
                    className={cn(
                      "font-semibold text-sm",
                      selectedRole === role.id ? "text-gray-900" : "text-gray-700"
                    )}
                  >
                    {role.title}
                  </h4>
                  <Badge
                    variant="secondary"
                    className={cn("text-[10px] px-2 py-0.5 h-5", role.badgeStyle)}
                  >
                    {role.badge}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">{role.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Permissions Panel */}
        <div className="md:col-span-8">

          <div className="space-y-6">
            {PERMISSION_SECTIONS.filter(s => s.roles.includes(selectedRole)).map((section) => (
              <div
                key={section.key}
                className="bg-gray-50/80 rounded-xl p-6 border border-gray-100"
              >
                <h4 className="font-medium text-gray-800 mb-6">
                  {section.title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
                  {section.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 font-medium capitalize">
                        {item}
                      </span>
                      <Switch
                        checked={permissions[section.key]?.includes(item) || false}
                        onCheckedChange={() =>
                          togglePermission(section.key, item)
                        }
                        className="data-[state=checked]:bg-rv-toggle-bg data-[state=unchecked]:bg-gray-200 **:data-[slot=switch-thumb]:bg-rv-switch-thumb"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Settings Section (Standalone) */}
            <div className="bg-gray-50/80 rounded-xl p-6 border border-gray-100">
              <h4 className="font-medium text-gray-800 mb-6">Settings</h4>
              <div className="flex items-center justify-between max-w-[45%]">
                <span className="text-sm text-gray-600 font-medium font-OutfitMedium ">Access Settings Tab</span>
                <Switch
                  checked={permissions["settings"]?.includes("access") || false}
                  onCheckedChange={() => togglePermission("settings", "access")}
                  className="data-[state=checked]:bg-rv-toggle-bg data-[state=unchecked]:bg-gray-200 **:data-[slot=switch-thumb]:bg-rv-switch-thumb"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                className="bg-rvlightblue hover:bg-sky-300 px-12   text-sky-900 font-OutfitMedium">
                <IoMdSave className="w-4 h-4" />
                Save Permissions
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};