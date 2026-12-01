import { Router } from "express";
import auth from "../../middlewares/auth";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  bookingController.createBooking,
);

const bookingRouter = router;

export default bookingRouter;
