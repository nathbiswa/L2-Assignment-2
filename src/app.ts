import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { userRouter } from "./modules/users/user.route";
import authRoute from "./modules/auth/auth.route";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  //   res.send("Hello World");
  res.status(200).json({
    success: "true",
    message: "This is a root router",
    author: "Admin",
  });
});

app.use("/api/v1/auth", userRouter);
app.use("/api/v1/auth", authRoute);

export default app;
