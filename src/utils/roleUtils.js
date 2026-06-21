export const ROLES = {
  ADMIN: "admin",
  USER: "user"
};

export function checkRole(userRole, requiredRole) {
  return userRole === requiredRole;
}
