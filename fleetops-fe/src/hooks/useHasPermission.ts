import { authClient } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { userService, UserRole } from "@/services/user.service";

export const useHasPermission = () => {
    const { data: session } = authClient.useSession();
    const userId = session?.user?.id;

    // Fetch full user details if needed (since session might not have permissions array)
    const { data: user } = useQuery({
        queryKey: ["currentUser", userId],
        queryFn: () => userService.getOne(userId!),
        enabled: !!userId,
    });

    const hasPermission = (section: string, action: string) => {
        if (!user) return false;
        if (user.role === UserRole.ADMIN) return true; // Admins have all permissions
        
        const permissionString = `${section}:${action}`.toLowerCase();
        return user.permissions?.includes(permissionString) || false;
    };

    return { hasPermission, isLoading: !user && !!userId, user };
};
