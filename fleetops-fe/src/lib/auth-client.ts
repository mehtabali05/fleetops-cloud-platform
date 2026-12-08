// import { createAuthClient } from "better-auth/react";

// export const authClient = createAuthClient({
//   baseURL: "http://localhost:3000/api/auth",
// }); 

import { createAuthClient } from "better-auth/react";
import { adminClient, twoFactorClient } from "better-auth/client/plugins";
import { backendDomain } from "../configs/axios.config";

export const authClient = createAuthClient({
  baseURL: backendDomain.development, // must be exact backend auth url base
  plugins: [adminClient(), twoFactorClient()],
});