import { eventService } from "./event.service";
const createEvent = async (req, res) => {
    try {
        const { title, description, category, date, location, total_seats, price, organizer_id, } = req.body;
        // 1. Validation
        if (!title ||
            !description ||
            !category ||
            !date ||
            !location ||
            total_seats === undefined ||
            price === undefined) {
            return res.status(400).json({
                success: false,
                message: "Validation failure: All fields are required",
            });
        }
        // 2. Data Type Validation
        if (typeof title !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            typeof location !== "string" ||
            typeof date !== "string" ||
            typeof total_seats !== "number" ||
            typeof price !== "number") {
            return res.status(400).json({
                success: false,
                message: "Invalid data types",
            });
        }
        // 3. Business Validation
        if (!title.trim() ||
            !description.trim() ||
            !category.trim() ||
            !location.trim() ||
            Number.isNaN(Date.parse(date)) ||
            !Number.isInteger(total_seats) ||
            total_seats <= 0 ||
            !Number.isFinite(price) ||
            price < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event information",
            });
        }
        // 4. Get Organizer ID from JWT
        const organizerId = req.user.id;
        // 5. Create Event
        const result = await eventService.createEventIntoDB({
            title: title.trim(),
            description: description.trim(),
            category: category.trim(),
            date,
            location: location.trim(),
            total_seats,
            price,
        }, organizerId);
        // 6. Success Response
        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result.rows[0],
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
const getAllEvents = async (req, res) => {
    try {
        const search = req.query.search;
        const result = await eventService.getAllEventsFromDB(search);
        return res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result.rows,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
const getSingleEvent = async (req, res) => {
    try {
        const id = Number(req.params.id);
        // Validate ID
        if (!Number.isInteger(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }
        const result = await eventService.getSingleEventFromDB(id.toString());
        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result.rows[0],
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
const updateEvent = async (req, res) => {
    try {
        // Step 1: Get Event ID
        const id = Number(req.params.id);
        // Step 2: Validate Event ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }
        // Step 3: Check empty body
        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide event information",
            });
        }
        // Step 4: Allowed fields
        const allowedFields = [
            "title",
            "description",
            "category",
            "date",
            "location",
            "total_seats",
            "price",
        ];
        // Step 5: Check invalid fields
        const fields = Object.keys(req.body);
        const invalidFields = fields.filter((field) => !allowedFields.includes(field));
        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid update fields",
                fields: invalidFields,
            });
        }
        // Step 6: Get Organizer ID from JWT
        const organizerId = req.user.id;
        // Step 7: Update Event
        const result = await eventService.updateEventIntoDB(req.body, id.toString(), organizerId);
        // Step 8: Check Event
        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }
        // Step 9: Success Response
        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result.rows[0],
        });
    }
    catch (error) {
        console.log(error);
        if (error.message === "Total seats cannot be less than tickets already sold") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: error?.message || "Internal server error",
        });
    }
};
const deleteEvent = async (req, res) => {
    try {
        // Step 1: Get Event ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }
        // Step 2: Get Organizer ID
        const organizerId = req.user.id;
        // Step 3: Delete Event
        await eventService.deleteEventFromDB(id.toString(), organizerId);
        // Step 4: Success Response
        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};
export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
//# sourceMappingURL=event.controller.js.map