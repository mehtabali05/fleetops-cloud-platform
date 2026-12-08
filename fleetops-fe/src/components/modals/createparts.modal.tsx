import { useEffect, useState } from "react";
import { useCreatePartInventory, useUpdatePartInventory } from "@/hooks/usePartInventoryQueries";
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
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "lucide-react";
import { BsFillPlusSquareFill } from "react-icons/bs";
import type { PartsInventoryCategory, PartsInventoryStatus } from "@/services/partsinventory.service";
import { useBranches } from "@/hooks/useBranchQueries";

interface AddNewPartModalProps {
  triggerButton?: React.ReactNode;
  initialData?: any;
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

const INITIAL_FORM = {
  partName: "",
  category: "plumbing" as PartsInventoryCategory,
  branch: "",
  sku: "",
  status: "in stock" as PartsInventoryStatus,
  stockQuantity: "" as any,
  reorderLevel: "" as any,
  cost: "",
  salePrice: "",
  photoUrl: "",
  imageFile: null as File | null,
  description: "",
};

export function AddNewPartModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: AddNewPartModalProps) {
  const [open, setOpen] = useState(false);
  const isEditMode = mode === "edit";
  const isViewMode = mode === "view";
  const { mutate: createPart, isPending } = useCreatePartInventory();
  const { data: branches = [] } = useBranches();
  const { mutate: updatePart } = useUpdatePartInventory();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, imageFile: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const foundBranch = branches.find((b: any) => b.name === initialData?.branch || b.id === initialData?.branchId);
    if (open && initialData) {
      setFormData({
        branch: foundBranch?.id || "",
        partName: initialData?.partName || initialData?.name || "",
        category: initialData?.category?.toLowerCase() || "plumbing",
        status: initialData?.status
          ? initialData.status.toLowerCase()
          : "in stock",
        sku: initialData?.partId || "",
        stockQuantity: initialData?.quantity,
        reorderLevel: initialData?.reorder,
        cost: initialData?.costPrice || "",
        salePrice: initialData?.salePrice?.replace("$", "") || "",
        photoUrl: initialData?.imageUrl || "",
        description: initialData?.description || "",
        imageFile: null,
      });
      setImagePreview(initialData?.imageUrl || null);
    } else if (open && !initialData) {
      setFormData(INITIAL_FORM);
      setImagePreview(null);
    }
  }, [open, initialData, branches]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: formData.partName,
      category: formData.category,
      status: formData.status.toLocaleLowerCase() as PartsInventoryStatus,
      partId: formData.sku,
      quantity: Number(formData.stockQuantity) || 0,
      reorder: Number(formData.reorderLevel) || 0,
      costPrice: formData.cost.toString(),
      salePrice: formData.salePrice.toString(),
      imageUrl: formData.photoUrl,
      image: formData.imageFile,
      branchId: formData.branch,
      description: formData.description,
    }

    if (isEditMode && initialData?.id) {
      updatePart({ id: initialData.id, payload }, {
        onSuccess: () => setOpen(false),
      })
    } else {
      createPart(payload, {
        onSuccess: () => {
          setFormData(INITIAL_FORM);
          setOpen(false);
        },
      },)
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
            Add Parts
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-8 2xl:p-12">
        <DialogHeader>
          <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue">
            {isViewMode ? "View Part" : isEditMode ? "Edit Part" : "Add New Part"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-2 2xl:space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 2xl:gap-8">
            {/* Part Name */}
            <div className="space-y-2 2xl:space-y-3 col-span-2">
              <Label htmlFor="partName" className="text-sm 2xl:text-base font-medium text-slate-700">
                Part Name
              </Label>
              <Input
                id="partName"
                placeholder="Enter part name"
                disabled={isViewMode}
                value={formData.partName}
                onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2 2xl:space-y-3 col-span-2">
              <Label htmlFor="description" className="text-sm 2xl:text-base font-medium text-slate-700">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Enter part description (optional)"
                disabled={isViewMode}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full min-h-[100px] 2xl:min-h-[130px] rounded-lg px-4 py-3 2xl:text-base bg-rv-white shadow-none border-none focus-visible:ring-1 focus-visible:ring-rv-toggle-bg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 2xl:gap-8">
            {/* SKU/Auto-generated */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="sku" className="text-sm 2xl:text-base font-medium text-slate-700">
                SKU / Part ID
              </Label>
              <Input
                id="sku"
                placeholder="Auto-generated"
                disabled={isViewMode}
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
              />
            </div>

            {/* Category */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="category" className="text-sm 2xl:text-base font-medium text-slate-700">
                Category
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value as PartsInventoryCategory })}
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl 2xl:text-base">
                  <SelectItem value="appliances">Appliances</SelectItem>
                  <SelectItem value="brakes">Brakes</SelectItem>
                  <SelectItem value="lighting">Lighting</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electric">Electric</SelectItem>
                  <SelectItem value="towing">Towing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 2xl:gap-8">
            {/* Status */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="status" className="text-sm 2xl:text-base font-medium text-slate-700">
                Status
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as PartsInventoryStatus })}
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl 2xl:text-base">
                  <SelectItem value="in stock">In Stock</SelectItem>
                  <SelectItem value="low stock">Low Stock</SelectItem>
                  <SelectItem value="out of stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Branch */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="branch" className="text-sm 2xl:text-base font-medium text-slate-700">
                Branch
              </Label>
              <Select
                value={formData.branch}
                onValueChange={(value) => setFormData({ ...formData, branch: value })}
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent className="rounded-xl 2xl:text-base">
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 2xl:gap-8">
            {/* Stock Quantity */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="stockQuantity" className="text-sm 2xl:text-base font-medium text-slate-700">
                Stock Quantity
              </Label>
              <Input
                id="stockQuantity"
                type="number"
                placeholder="5"
                min={0}
                disabled={isViewMode}
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>

            {/* Reorder Level */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="reorderLevel" className="text-sm 2xl:text-base font-medium text-slate-700">
                Reorder Level
              </Label>
              <Input
                id="reorderLevel"
                type="number"
                placeholder="5"
                disabled={isViewMode}
                min={0}
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 2xl:gap-8">
            {/* Cost Price */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="cost" className="text-sm 2xl:text-base font-medium text-slate-700">
                Cost Price ($)
              </Label>
              <Input
                id="cost"
                type="number"
                placeholder="$0"
                min={0}
                disabled={isViewMode}
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>

            {/* Sale Price */}
            <div className="space-y-2 2xl:space-y-3">
              <Label htmlFor="salePrice" className="text-sm 2xl:text-base font-medium text-slate-700">
                Sale Price ($)
              </Label>
              <Input
                id="salePrice"
                type="number"
                placeholder="$0"
                min={0}
                disabled={isViewMode}
                value={formData.salePrice}
                onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                className="w-full rounded-lg px-4 py-5 2xl:h-14 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2 2xl:space-y-3">
            <Label htmlFor="photo-upload" className="text-sm 2xl:text-base font-medium text-slate-700">
              Photo Upload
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
                        onClick={() => document.getElementById("photo-upload")?.click()}
                      >
                        Change Image
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center py-8 cursor-pointer w-full"
                  onClick={() => !isViewMode && document.getElementById("photo-upload")?.click()}
                >
                  <Upload className="h-8 w-8 text-slate-400 mb-2" />
                  <p className="text-sm text-slate-500">Click to upload image</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                </div>
              )}
              <input
                id="photo-upload"
                type="file"
                accept="image/png, image/jpeg"
                disabled={isViewMode}
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl border-slate-300 px-6 h-11 2xl:h-13 2xl:text-base"
            >
              Cancel
            </Button>
            {!isViewMode && (
              <Button
                type="submit"
                disabled={isPending}
                className="w-[76%] rounded-lg bg-rv-toggle-bg px-8 font-OutfitMedium text-slate-800 hover:bg-cyan-500 h-11 2xl:h-13 2xl:text-base disabled:opacity-50"
              >
                {isPending ? "Adding..." : isEditMode ? "Edit Part" : "Add Part"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
