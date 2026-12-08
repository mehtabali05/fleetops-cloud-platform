import {
  type FC,
  useContext,
  createContext,
  type PropsWithChildren,
} from "react";
import { type BetterFetchError } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
export { authClient };

type SessionObject = typeof authClient.$Infer.Session;

type CustomUser = SessionObject["user"] & {
  role?: "admin" | "manager" | "technician" | "customer";
};

type Data = {
  user: CustomUser;
  session: SessionObject["session"];
};

interface ContextData {
  refetchUser: () => void;
  isLoading: boolean;
  data: Data | null;
}

interface BetterAuthProviderProps extends PropsWithChildren {
  refetchOnError?: boolean;
  onError?: (error: BetterFetchError) => void;
}

const UserAuthContext = createContext<ContextData>({} as ContextData);

export const UserProvider: FC<BetterAuthProviderProps> = ({
  onError,
  children,
}) => {
  const { data: authData, isPending, error, refetch } = authClient.useSession();

  // error callback
  if (error) {
    onError?.(error);
  }

  return (
    <UserAuthContext.Provider
      value={{
        data: authData?.user && authData?.session ? (authData as Data) : null,
        isLoading: isPending,
        refetchUser: refetch,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserAuthContext);
  return context;
};