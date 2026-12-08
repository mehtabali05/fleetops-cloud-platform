import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements,
  project: ["create", "share", "update", "delete"],
} as const;

export const ac = createAccessControl(statement);

export const admin = ac.newRole({
  project: ["create", "update", "delete"],
  ...adminAc.statements,
});

export const manager = ac.newRole({
  user: ["create", "update", "delete"], // ✅ FIX: allow user creation
});


export const technician = ac.newRole({}) as any;

export const customer = ac.newRole({}) as any;