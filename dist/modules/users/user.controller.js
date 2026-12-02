import { userService } from "./user.service";
import { pool } from "../../db";
const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existUser = await pool.query(`SELECT * FROM users WHERE email = $1`, [
            email,
        ]);
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "validation failure",
            });
        }
        if (existUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }
        const result = await userService.createUserIntoDB(req.body);
        return res.status(201).json({
            success: "true",
            message: "User created successfull",
            data: result.rows[0],
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
export const userController = {
    createUser,
};
//# sourceMappingURL=user.controller.js.map