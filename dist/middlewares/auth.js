import jwt, {} from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
const auth = (...roles) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            // 1. Token check
            if (!authHeader) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access!",
                });
            }
            const token = authHeader.startsWith("Bearer ")
                ? authHeader.split(" ")[1]
                : authHeader;
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Token is required",
                });
            }
            // 2. Verify token
            const decoded = jwt.verify(token, config.jwt_secret);
            // 3. Find user
            const user = await pool.query("SELECT * FROM users WHERE id = $1", [
                decoded.id,
            ]);
            if (user.rows.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: "User not found",
                });
            }
            // 4. Check role
            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden! You are not authorized",
                });
            }
            // 5. Set user information
            req.user = {
                id: user.rows[0].id,
                role: user.rows[0].role,
            };
            return next();
        }
        catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token",
            });
        }
    };
};
export default auth;
//# sourceMappingURL=auth.js.map