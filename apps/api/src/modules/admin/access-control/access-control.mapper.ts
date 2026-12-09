import type {
    Permission,
    Role,
    User,
} from "@repo/shared";
import { Prisma } from "../../../../generated/prisma/client";





type RoleWithPermissions = Prisma.RoleGetPayload<{
    select: {
        id: true;
        name: true;
        description: true;
        permissions: {
            select: {
                permission: {
                    select: {
                        id: true;
                        code: true;
                        name: true;
                    };
                };
            };
        };
    };
}>;

type UserWithRolesAndPermissions = Prisma.UserGetPayload<{
    select: {
        id: true;
        name: true;
        username: true;
        email: true;
        isActive: true;
        roles: {
            select: {
                role: {
                    select: {
                        id: true;
                        name: true;
                        description: true;
                        permissions: {
                            select: {
                                permission: {
                                    select: {
                                        id: true;
                                        code: true;
                                        name: true;
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
    };
}>;


export function mapUser(
    user: UserWithRolesAndPermissions
): User {
    const roles: Role[] = user.roles.map(
        (entry) => mapRole(entry.role)
    );

    const permissionMap = new Map<number, Permission>();

    for (const role of roles) {
        for (const permission of role.permissions) {
            permissionMap.set(
                permission.id,
                permission
            );
        }
    }

    return {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email ?? "",
        isActive: user.isActive,
        roles,
        permissions: Array.from(
            permissionMap.values()
        ),
    };
}


export function mapRole(
    role: RoleWithPermissions
): Role {
    return {
        id: role.id,
        name: role.name,
        description: role.description,

        permissions: role.permissions.map(
            (item): Permission => ({
                id: item.permission.id,
                code: item.permission.code,
                name: item.permission.name,
                description: "",
            })
        ),
    };
}