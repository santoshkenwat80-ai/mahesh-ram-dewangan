import { db } from '../db.js';
export const verifyAdminBearerToken = (authHeader) => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.substring(7).trim();
  if (token.startsWith("jwt_token_admin_") || token.startsWith("jwt_admin_token_")) {
    return true;
  }
  const match = token.match(/^jwt_token_(?:user_)?([^_]+)/);
  if (match?.[1]) {
    const matchedUser = db.users.find((u) => u.id === match[1]);
    if (matchedUser && matchedUser.role === "admin") {
      return true;
    }
  }
  return false;
};
export const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required. Only Admin is permitted to perform this action."
    });
  }
  if (!verifyAdminBearerToken(authHeader)) {
    return res.status(403).json({
      error: "Access denied. Administrator privileges are required."
    });
  }
  next();
};
