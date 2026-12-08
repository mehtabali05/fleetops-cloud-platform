// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Button } from "@/components/ui/button";
import { RolesAndPermissionsContent } from "@/components/rolespermission/rolespermissioncontent";
// import { IoMdSave } from "react-icons/io";

export const RolesPermissionsPage = () => {
  return (

    <>
      <div className="w-full p-6 bg-white rounded-2xl border border-gray-100">
        {/* Header Section */}
        <div className="mb-6 space-y-1">
          <h2 className="text-lg font-bold text-gray-800">Role & Permissions</h2>
          <p className="text-sm text-gray-500">
            Manage user roles, access levels, and permissions across departments.
          </p>
        </div>

        {/* Controls Section */}
        {/* <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {/* Department Select */}
        {/* <Select>
              <SelectTrigger className="w-full sm:w-[240px] bg-rv-white border-gray-100 h-10 text-gray-600">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="hr">Human Resources</SelectItem>
              </SelectContent>
            </Select> */}

        {/* Sort Select */}
        {/* <Select>
              <SelectTrigger className="w-full sm:w-[240px] bg-rv-white border-gray-100 h-10 text-gray-600">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="date">Date Created</SelectItem>
                <SelectItem value="role">Role Level</SelectItem>
              </SelectContent>
            </Select> */}
        {/* </div> */}

        {/* Save Button */}
        {/* <Button 
            className="bg-rvlightblue hover:bg-sky-300 px-12   text-sky-900 font-OutfitMedium">
            <IoMdSave className="w-4 h-4" />
            Save Permissions
          </Button> */}
        {/* </div> */}
      </div>


      <RolesAndPermissionsContent />

    </>
  );
};