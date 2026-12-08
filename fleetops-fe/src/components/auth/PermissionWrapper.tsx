import React from "react";
import { useHasPermission } from "@/hooks/useHasPermission";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface PermissionWrapperProps {
    section: string;
    action: string;
    children: React.ReactElement;
    fallbackMessage?: string;
}

export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
    section,
    action,
    children,
    fallbackMessage,
}) => {
    const { hasPermission, isLoading } = useHasPermission();

    if (isLoading) return children;

    const allowed = hasPermission(section, action);

    if (allowed) return children;

    // Derive dynamic message if not provided
    const dynamicMessage = fallbackMessage || `You do not have permission to ${action} ${section.replace("_", " ")}`;

    // If not allowed, clone the child and add disabled prop if it's a component that supports it
    // We cast to any to avoid TS errors with cloneElement props
    const disabledChild = React.cloneElement(children as React.ReactElement<any>, {
        disabled: true,
        className: `${(children as any).props?.className || ""} opacity-50 cursor-not-allowed pointer-events-none`,
        // We override onClick and onMouseDown to prevent any action (like opening modals)
        onClick: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
        },
        onMouseDown: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
        }
    });

    return (
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    <div className="inline-block cursor-not-allowed">
                        {disabledChild}
                    </div>
                </TooltipTrigger>
                <TooltipContent className="bg-red-50 text-red-600 border-red-100 z-[9999]">
                    <p className="text-xs font-medium">{dynamicMessage}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};
