import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middlewares/auth";

const router = Router();

router.post("/events", auth("organizer"), eventController.createEvent);
router.get("/events", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);

const eventRouter = router;

export default eventRouter;
