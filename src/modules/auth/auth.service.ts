import { pool } from "../../db";
import jwt from "jsonwebtoken";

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
  delete user.rows[0].password;
  //   console.log(user.rows[0]);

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

  return { token, user: user.rows[0] };
};

export const authService = {
  loginUserIntoDB,
};
