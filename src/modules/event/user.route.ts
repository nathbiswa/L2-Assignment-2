import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middlewares/auth";

const router = Router();

router.post("/events", auth("organizer"), eventController.createEvent);

const eventRouter = router;

export default eventRouter;
