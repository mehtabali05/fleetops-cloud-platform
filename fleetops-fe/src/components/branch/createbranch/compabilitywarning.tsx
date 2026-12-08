export const CapabilityWarning = () => {
  return (
    <div className="mt-4 rounded-2xl bg-[#EFF6FF] p-6 border border-slate-200 ring-1 ring-slate-100">
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="text-sm text-Outfit text-[#1D2C45] leading-relaxed">
              <strong>Important:</strong> Disabling capabilities will
              immediately restrict module access for all users at this branch.
              Transactions will not be offered.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
