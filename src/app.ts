import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { userRouter } from "./modules/users/user.route";
import authRoute from "./modules/auth/auth.route";
import eventRouter from "./modules/event/user.route";
import logger from "./middlewares/logger";
import bookingRouter from "./modules/bookings/booking.route";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import cors from "cors";

const app: Application = express();
var corsOptions = {
  origin: ["http://localhost:5000"],
  optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
};
app.use(cors(corsOptions));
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
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Global Error Handling Middleware
app.use(globalErrorHandler);

export default app;
