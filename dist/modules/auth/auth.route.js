import { Router } from "express";
import { authController } from "./auth.controller";
const route = Router();
route.post("/login", authController.loginUser);
const authRoute = route;
export default authRoute;
//# sourceMappingURL=auth.route.js.map