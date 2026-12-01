import { pool } from "../../db";
import bcrypt from "bcrypt";
import type { userType } from "./user.interface";

const createUserIntoDB = async (payload: userType) => {
  //   console.log(req.body);
  const { name, email, password, role } = payload;

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log(hashPassword);
  const result = await pool.query(
    `
  INSERT INTO users(name, email, password, role ) VALUES
  ($1,$2,$3,$4) RETURNING *
  `,
    [name, email, hashPassword, role],
  );
  delete result.rows[0].password;
  // console.log(result);
  return result;
};

export const userService = {
  createUserIntoDB,
};
