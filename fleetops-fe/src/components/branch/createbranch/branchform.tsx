import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BranchCapabilities } from "./branchcapablities";
import { useCreateBranch } from "@/hooks/useBranchQueries";
import { useUpdateBranch } from "@/hooks/useBranchQueries";
import { useEffect } from "react";
import { useGetBranch } from "@/hooks/useBranchQueries";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BranchStatus } from "@/services/branch.service";
import { useManagers, useTechnicians } from "@/hooks/useUserQueries";
import { useParams } from "react-router-dom";

const INITIAL_FORM_DATA = {
  branchName: "",
  branchCode: "",
  status: "active" as BranchStatus,
  streetAddress: "",
  city: "",
  state: "",
  zip: "",
  phoneNumber: "",
  email: "",
  branchManager: "",
  technician: "",
};

const INITIAL_CAPABILITIES = [
  { id: "rentals", title: "Rentals", description: "Enable rental bookings, fleet management, and availability tracking", enabled: false },
  { id: "sales", title: "Sales", description: "Access to vehicle sales, financing options, and deal management", enabled: false },
  { id: "service", title: "Service & Maintenance", description: "Workshop scheduling, repair tracking, and service history management", enabled: false },
  { id: "partInventory", title: "Part Inventory", description: "Stock management, ordering system, and parts catalog access", enabled: false },
];

export function AddNewBranch({ mode = "create" }: { mode?: "create" | "edit" }) {
  const { id } = useParams();
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [capabilities, setCapabilities] = useState(INITIAL_CAPABILITIES);
  const { data: branch, isLoading } = useGetBranch(id ?? "");
  const { mutate: createBranch, isPending: isCreating } = useCreateBranch();
  const { mutate: updateBranch, isPending: isUpdating } = useUpdateBranch();
  const { data: technicians = [] } = useTechnicians();
  const { data: managers = [] } = useManagers();

  useEffect(() => {
    if (mode === "edit" && branch) {
      setFormData({
        branchName: branch.name || "",
        branchCode: branch.code || "",
        status: branch.status,
        streetAddress: branch.streetAddress || "",
        city: branch.city || "",
        state: branch.state || "",
        zip: branch.zipCode || "",
        phoneNumber: branch.phoneNumber || "",
        email: branch.emailAddress || "",
        branchManager: branch.branchManager?.id || "",
        technician: branch.technician?.id ?? "",
      });

      setCapabilities((prev) =>
        prev.map((cap) => ({
          ...cap,
          enabled:
            cap.id === "rentals"
              ? branch.accessRentals ?? false
              : cap.id === "sales"
                ? branch.accessSales ?? false
                : cap.id === "service"
                  ? branch.accessServiceAndMaintenance ?? false
                  : cap.id === "partInventory"
                    ? branch.accessPartInventory ?? false
                    : false,
        }))
      );
    }
  }, [mode, branch]);

  if (isLoading && mode === "edit") return <div>Loading branch data...</div>;

  const title = mode === "edit" ? "Update Branch" : "Add New Branch";
  const isPending = isCreating || isUpdating;
  const buttonLabel = isPending ? (mode === "edit" ? "Updating..." : "Creating...") : (mode === "edit" ? "Update Branch" : "Create Branch");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleToggle = (id: string) => {
    setCapabilities((prev) =>
      prev.map((cap) =>
        cap.id === id ? { ...cap, enabled: !cap.enabled } : cap,
      ),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const capMap = Object.fromEntries(
      capabilities.map((c) => [c.id, c.enabled])
    );

    const payload = {
      name: formData.branchName,
      code: formData.branchCode,
      streetAddress: formData.streetAddress,
      city: formData.city,
      state: formData.state,
      zipCode: formData.zip,
      status: formData.status,
      phoneNumber: formData.phoneNumber,
      emailAddress: formData.email,
      branchManagerId: formData.branchManager,
      technicianId: formData.technician,
      accessRentals: capMap["rentals"] ?? false,
      accessSales: capMap["sales"] ?? false,
      accessServiceAndMaintenance: capMap["service"] ?? false,
      accessPartInventory: capMap["partInventory"] ?? false,
    };

    if (mode === "create") {
      createBranch(payload, {
        onSuccess: () => {
          setFormData(INITIAL_FORM_DATA);
          setCapabilities(INITIAL_CAPABILITIES);
        },
      });
    } else {
      updateBranch({
        id: id!,
        data: payload,
      });
    }

  };

  return (
    <div className="min-h-screen ">
      <div className="mx-auto ">
        {/* Header */}
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <button
            type="button"
            className="mb-4 flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Rental Details
          </button>
          <h1 className="text-2xl font-semibold text-slate-800">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create a new franchise location and configure its capabilities
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Branch Information */}
          <div className="rounded-2xl bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Branch Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Basic details about the franchise location
            </p>
            {/* Branch */}
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label
                  htmlFor="branchName"
                  className="text-sm font-OutfitMedium text-slate-700"
                >
                  Branch Name<span className="text-red-500">*</span>
                </Label>
                <Input
                  id="branchName"
                  name="branchName"
                  placeholder="e.g., Denver Downtown"
                  value={formData.branchName}
                  onChange={handleChange}
                  className="rounded-lg px-4 py-6  bg-rv-white  shadow-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="branchCode"
                  className="text-sm font-OutfitMedium text-slate-700"
                >
                  Branch Code<span className="text-red-500">*</span>
                </Label>
                <Input
                  id="branchCode"
                  name="branchCode"
                  placeholder="e.g., PHX-001"
                  value={formData.branchCode}
                  onChange={handleChange}
                  className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="status"
                  className="text-sm font-Outfit text-black"
                >
                  Status <span className="text-red-500">*</span>
                </Label>
                <Select
                  key={formData.status}
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value as BranchStatus })
                  }
                >
                  <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Address */}
            <div className="mt-6">
              <h3 className="text-base font-semibold text-slate-800">
                Location
              </h3>

              <div className="mt-4 space-y-2">
                <Label
                  htmlFor="streetAddress"
                  className="text-sm font-OutfitMedium text-slate-700"
                >
                  Street Address
                </Label>
                <Input
                  id="streetAddress"
                  name="streetAddress"
                  placeholder="123 Street Address"
                  value={formData.streetAddress}
                  onChange={handleChange}
                  className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label
                    htmlFor="city"
                    className="text-sm font-OutfitMedium text-slate-700"
                  >
                    City
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="e.g., Denver"
                    value={formData.city}
                    onChange={handleChange}
                    className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="state"
                    className="text-sm font-OutfitMedium text-slate-700"
                  >
                    State
                  </Label>
                  <Input
                    id="state"
                    name="state"
                    placeholder="e.g., CO"
                    value={formData.state}
                    onChange={handleChange}
                    className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="zip"
                    className="text-sm font-OutfitMedium text-slate-700"
                  >
                    ZIP Code
                  </Label>
                  <Input
                    id="zip"
                    name="zip"
                    placeholder="e.g., 80201"
                    value={formData.zip}
                    onChange={handleChange}
                    className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                  />
                </div>
              </div>
            </div>


          </div>

          {/* Contact Information */}
          <div className="rounded-2xl bg-white p-6 ">
            <h2 className="text-lg font-semibold text-slate-800">
              Contact Information
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="phoneNumber"
                  className="text-sm font-OutfitMedium text-slate-700"
                >
                  Phone Number
                </Label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  placeholder="(555) 123-4567"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-OutfitMedium text-slate-700"
                >
                  Email Address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="branch@rvfranchise.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="rounded-lg px-4 py-6  bg-rv-white shadow-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Manager  */}
              <div className="mt-6 space-y-2">
                <Label
                  htmlFor="branchManager"
                  className="text-sm font-medium text-slate-700"
                >
                  Manager Name
                </Label>
                <Select
                  key={formData.branchManager}
                  value={formData.branchManager}
                  onValueChange={(value) =>
                    setFormData({ ...formData, branchManager: value })
                  }
                >
                  <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                    <SelectValue placeholder="e.g., John Doe" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {managers.map((manager: any) => (
                      <SelectItem key={manager.id} value={manager.id}>
                        {manager.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Technician */}
              <div className="mt-6 space-y-2">
                <Label
                  htmlFor="technician"
                  className="text-sm font-medium text-slate-700"
                >
                  Technician Name
                </Label>
                <Select
                  key={formData.technician}   // ✅ IMPORTANT FIX
                  value={formData.technician}
                  onValueChange={(value) =>
                    setFormData({ ...formData, technician: value })
                  }
                >
                  <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                    <SelectValue placeholder="e.g., John Doe" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {technicians.map((tech: any) => (
                      <SelectItem key={tech.id} value={tech.id}>
                        {tech.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Capabilities — now inside the form so the submit button covers it */}
          <BranchCapabilities
            capabilities={capabilities}
            onToggle={handleToggle}
          />

          {/* Submit */}
          <div className="flex justify-end pb-6">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-rvblue px-8 py-3 text-sm cursor-pointer font-semibold text-white hover:bg-rvblue/90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
            >
              {buttonLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}