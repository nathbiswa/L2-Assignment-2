import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { userRouter } from "./modules/users/user.route";
import authRoute from "./modules/auth/auth.route";
import eventRouter from "./modules/event/user.route";
import logger from "./middlewares/logger";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is my secend assignment for Level 2 Backend Architecture",
    author: "Admin",
  });
});

app.use("/api/v1/auth", userRouter);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1", eventRouter);
app.use("/api/v1/events", eventRouter);

export default app;
