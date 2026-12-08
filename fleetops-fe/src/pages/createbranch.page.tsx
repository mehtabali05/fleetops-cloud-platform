import { AddNewBranch } from "@/components/branch/createbranch/branchform";
import { CapabilityWarning } from "@/components/branch/createbranch/compabilitywarning";
import React from "react";


export const CreateBranchPage: React.FC = () => {
  return (
    <>
      <div>
        <AddNewBranch />
        <CapabilityWarning />
      </div>
    </>
  ) 
};
