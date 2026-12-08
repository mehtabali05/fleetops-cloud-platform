import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BsFillPlusSquareFill } from "react-icons/bs";
import { useCreateRvListing, useUpdateRvListing } from "@/hooks/useRvListingQueries";
import type { RVCategory, RVFuelType, RVListingStatus, RVTransmission } from "@/services/rvlisting.service";
import { useBranches } from "@/hooks/useBranchQueries";

interface AddNewRVListingModalProps {
  triggerButton?: React.ReactNode;
  initialData?: any;
  mode?: "edit" | "view" | "create";
  disabled?: boolean;
}

const INITIAL_DATA = {
  rvModel: "",
  category: "motor-home" as RVCategory,
  price: "",
  branch: "",
  listedDate: "",
  saleDate: "",
  status: "available" as RVListingStatus,
  year: "",
  length: "",
  sleeps: "",
  transmission: "automatic" as RVTransmission,
  fuelType: "gas" as RVFuelType,
  photoUrl: "",
  image: null as File | null,
}

export function AddNewRVListingModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: AddNewRVListingModalProps) {
  const [open, setOpen] = useState(false);
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";
  const { mutate: createListing } = useCreateRvListing();
  const { data: branches = [], isLoading } = useBranches();
  const { mutate: updateRVListing } = useUpdateRvListing();

  const [formData, setFormData] = useState(INITIAL_DATA);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  useEffect(() => {
    const foundBranch = branches.find((b: any) => b.name === initialData?.branch || b.id === initialData?.branchId);
    if (open && initialData) {
      setFormData({
        ...formData,
        branch: foundBranch?.id?.toString() || initialData?.branchId || initialData?.branch || "",
        rvModel: initialData?.rvModel || "",
        status: initialData?.status
          ? initialData.status.toLowerCase().replace(" ", "_") as RVListingStatus
          : "available",
        year: initialData.year || "-",
        length: initialData.length || "0",
        sleeps: initialData.sleeps,
        listedDate: initialData?.listedDate ? initialData.listedDate.split('T')[0] : "",
        saleDate: initialData?.saleDate ? initialData.saleDate.split('T')[0] : "",
        price: initialData?.price || "0.00",
        photoUrl: initialData?.imageUrl || "",
        image: null,
      });
      setImagePreview(initialData?.imageUrl || null);
    } else if (open && !initialData) {
      setFormData(INITIAL_DATA);
      setImagePreview(null);
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    const payload = {
      name: formData.rvModel,
      branchId: formData.branch,
      category: formData.category,
      status: formData.status,
      price: formData.price,
      year: formData.year,
      length: formData.length,
      sleeps: formData.sleeps,
      transmission: formData.transmission,
      fuelType: formData.fuelType,
      imageUrl: formData.photoUrl,
      image: formData.image,
    }

    if (isEditMode && initialData?.id) {
      updateRVListing({ id: initialData.id, payload }, {
        onSuccess: () => {
          setFormData(INITIAL_DATA);
          setImagePreview(null);
          setOpen(false);
        }
      })
    } else {
      createListing(payload, {
        onSuccess: () => {
          setFormData((INITIAL_DATA));
          setImagePreview(null);
          setOpen(false);
        }
      })
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {triggerButton ? (
        <DialogTrigger asChild disabled={disabled}>{triggerButton}</DialogTrigger>
      ) : (
        <DialogTrigger asChild disabled={disabled}>
          <Button disabled={disabled} className="rounded-lg w-38 text-sm  bg-rvlightblue cursor-pointer font-OutfitMedium px-16 py-6 text-slate-800 hover:bg-cyan-500">
            <BsFillPlusSquareFill />
            Add RV Listing
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-6 sm:p-8 2xl:p-12">
        <DialogHeader>
          <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue">
            {isViewMode ? "RV Details" : isEditMode ? "Update RV" : "Add New RV Listing"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-2 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* RV Model/Name */}
            <div className="md:col-span-2 space-y-2">
              <Label
                htmlFor="rvModel"
                className="text-sm font-Outfit text-black"
              >
                RV Model / Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="rvModel"
                placeholder="e.g., Winnebago View 24J"
                value={formData.rvModel}
                onChange={(e) =>
                  setFormData({ ...formData, rvModel: e.target.value })
                }
                className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label
                htmlFor="category"
                className="text-sm font-Outfit text-black"
              >
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value as RVCategory })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="motor-home">Motor home</SelectItem>
                  <SelectItem value="trailer">Trailer</SelectItem>
                  <SelectItem value="camper">Camper</SelectItem>
                  <SelectItem value="class-a">Class A</SelectItem>
                  <SelectItem value="class-b">Class B</SelectItem>
                  <SelectItem value="class-c">Class C</SelectItem>
                  <SelectItem value="fifth-wheel">Fifth Wheel</SelectItem>
                  <SelectItem value="toy-hauler">Toy Hauler</SelectItem>
                  <SelectItem value="pop-up">Pop-up</SelectItem>
                  <SelectItem value="truck-camper">Truck Camper</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <Label
                htmlFor="price"
                className="text-sm font-Outfit text-black"
              >
                Price ($) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="price"
                placeholder="e.g., $25,000"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Branch */}
            <div className="space-y-2">
              <Label
                htmlFor="branch"
                className="text-sm font-Outfit text-black"
              >
                Branch <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.branch}
                onValueChange={(value) =>
                  setFormData({ ...formData, branch: value })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label
                htmlFor="status"
                className="text-sm font-Outfit text-black"
              >
                Status <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value as RVListingStatus })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="">
            {/* Specifications */}
            <div className="space-y-2">
              <Label
                htmlFor="year"
                className="text-sm font-Outfit text-black"
              >
                Specification
              </Label>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Input
                    id="year"
                    placeholder="2024"
                    value={formData.year}
                    onChange={(e) =>
                      setFormData({ ...formData, year: e.target.value })
                    }
                    className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                  />
                </div>

                <div className="space-y-2">
                  <Input
                    id="length"
                    placeholder="24 ft"
                    value={formData.length}
                    onChange={(e) =>
                      setFormData({ ...formData, length: e.target.value })
                    }
                    className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <Input
                  id="sleeps"
                  placeholder="4"
                  value={formData.sleeps}
                  onChange={(e) =>
                    setFormData({ ...formData, sleeps: e.target.value })
                  }
                  className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                />

                <Select
                  value={formData.transmission}
                  onValueChange={(value) =>
                    setFormData({ ...formData, transmission: value as RVTransmission })
                  }
                >
                  <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                    <SelectValue placeholder="Select Transmission" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="automatic">Automatic</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full">
                <Select
                  value={formData.fuelType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, fuelType: value as RVFuelType })
                  }
                >
                  <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                    <SelectValue placeholder="Select Fuel Type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="gas">Gas</SelectItem>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* RV Image */}
          <div className="space-y-2">
            <Label
              htmlFor="image"
              className="text-sm font-Outfit text-black"
            >
              RV Image
            </Label>
            <div className="flex flex-col items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-xl bg-rv-white">
              {imagePreview ? (
                <div className="relative w-full h-48 rounded-lg overflow-hidden group">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  {!isViewMode && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          document.getElementById('image-upload')?.click();
                        }}
                      >
                        Change Image
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center py-8 cursor-pointer w-full"
                  onClick={() => !isViewMode && document.getElementById('image-upload')?.click()}
                >
                  <BsFillPlusSquareFill className="text-3xl text-slate-400 mb-2" />
                  <p className="text-sm text-slate-500 font-Outfit">Click to upload image</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG or WEBP (max. 5MB)</p>
                </div>
              )}

              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isViewMode}
              />
            </div>
            {!formData.image && (
              <p className="text-xs text-slate-500 text-center">
                Showing currently saved image.
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="w-full flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl border-slate-300 px-6 h-11"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-[76%] rounded-lg bg-[#9FE1F4] px-8  font-OutfitMedium text-slate-800 hover:bg-cyan-500 h-11"
            >
              {isViewMode ? "RV Details" : isEditMode ? "Update RV" : isLoading ? "Saving..." : "Add New RV Listing"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
