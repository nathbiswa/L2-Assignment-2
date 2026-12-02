import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middlewares/auth";
const router = Router();
router.post("/", auth("organizer"), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);
const eventRouter = router;
export default eventRouter;
//# sourceMappingURL=user.route.js.map