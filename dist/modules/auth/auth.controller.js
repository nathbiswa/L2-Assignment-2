import {} from "express";
import { authService } from "./auth.service";
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        // 1. Validation Failure - 400
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Validation failure",
            });
        }
        const result = await authService.loginUserIntoDB(req.body);
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    }
    catch (error) {
        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }
        return res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
export const authController = {
    loginUser,
};
//# sourceMappingURL=auth.controller.js.map