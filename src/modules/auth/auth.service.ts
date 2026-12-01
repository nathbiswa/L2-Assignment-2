import { pool } from "../../db";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;
  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email],
  );

  //   if (user.rowCount === 0) {
  //     throw new Error("Invalide rowcount creadencial !!");
  //   }
  //   //   console.log(password, user.rows[0]);
  //   const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  //   if (!matchPassword) {
  //     throw new Error("Invalide password match creadencial !!");
  //   }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
  };

  const token = jwt.sign(
    jwtPayload,
    "N0GHyZbMdpjfl8hJRxvdLp7oInpv50wOuxSLNtjDoqe",
    { expiresIn: "1d" },
  );
  delete user.rows[0].password;
  return { token, user: user.rows[0] };
};

export const authService = {
  loginUserIntoDB,
};
