// import type { NextFunction, Request, Response } from "express";
// import jwt, { type JwtPayload } from "jsonwebtoken";
// import config from "../config";
// import { pool } from "../db";

// const auth = (...roles: any) => {
//   return async (req: Request, res: Response, next: NextFunction) => {
//     // console.log(roles);
//     // Check if the token exits
//     // Verify token
//     // Check if the user exits
//     // Is the user status is_acretive

//     const authHeader = req.headers.authorization;

//     if (!authHeader) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized access!",
//       });
//     }

//     const token = authHeader.startsWith("Bearer ")
//       ? authHeader.split(" ")[1]
//       : authHeader;

//     const decoded = jwt.verify(
//       token as string,
//       config.jwt_secret,
//     ) as JwtPayload;
//     // console.log(decoded);

//     const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [
//       decoded.id,
//     ]);

//     // console.log(user.rows[0]);
//     if (user.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     // Check user role
//     if (roles.length && !roles.includes(user.rows[0].role)) {
//       return res.status(403).json({
//         success: false,
//         message: "Forbidden! You are not authorized",
//       });
//     }

//     req.user = {
//       id: user.rows[0].id,
//       role: user.rows[0].role,
//     };
//     // if (!user.rows[0].is_active) {
//     //   return res.status(403).json({
//     //     success: false,
//     //     message: "Forbidden",
//     //   });
//     // }

//     req.user = decoded;

//     next();
//   };
// };

// export default auth;

import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";

const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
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
      const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;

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
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  };
};

export default auth;
