import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Capability = {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
};

interface BranchCapabilitiesProps {
  capabilities: Capability[];
  onToggle: (id: string) => void;
}

export function BranchCapabilities({
  capabilities,
  onToggle,
}: BranchCapabilitiesProps) {
  return (
    <div className="rounded-2xl bg-white p-6 mt-6 ">
      <h2 className="text-lg font-semibold text-slate-800">
        Branch Capabilities
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Configure which modules and features this branch can access
      </p>

      <div className="mt-6 space-y-6">
        {capabilities.map((capability) => (
          <div
            key={capability.id}
            className="flex items-start justify-between gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0"
          >
            <div className="flex-1">
              <Label
                htmlFor={capability.id}
                className="text-base font-medium text-slate-800 cursor-pointer"
              >
                {capability.title}
              </Label>
              <p className="mt-1 text-sm text-rv-description ">
                {capability.description}
              </p>
            </div>

            <Switch
              id={capability.id}
              checked={capability.enabled}
              onCheckedChange={() => onToggle(capability.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
