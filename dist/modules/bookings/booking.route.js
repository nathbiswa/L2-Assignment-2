import { Router } from "express";
import auth from "../../middlewares/auth";
import { bookingController } from "./booking.controller";
const router = Router();
router.post("/", auth("attendee", "organizer"), bookingController.createBooking);
router.get("/", auth(), bookingController.getMyBookings);
// Cancel Booking
router.patch("/:id/cancel", auth(), bookingController.cancelBooking);
const bookingRouter = router;
export default bookingRouter;
//# sourceMappingURL=booking.route.js.map