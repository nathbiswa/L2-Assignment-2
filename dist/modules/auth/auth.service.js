import { pool } from "../../db";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
const loginUserIntoDB = async (payload) => {
    const { email, password } = payload;
    const user = await pool.query(`
    SELECT * FROM users WHERE email=$1
    `, [email]);
    if (user.rowCount === 0) {
        throw new Error("Invalide rowcount creadencial !!");
    }
    const matchPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!matchPassword) {
        throw new Error("Invalide password match creadencial !!");
    }
    const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
    };
    const token = jwt.sign(jwtPayload, process.env.JWT_SECRET, {
        expiresIn: "1d",
    });
    delete user.rows[0].password;
    return { token, user: user.rows[0] };
};
export const authService = {
    loginUserIntoDB,
};
//# sourceMappingURL=auth.service.js.map