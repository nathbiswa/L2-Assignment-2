import { bookingService } from "./booking.service";
const createBooking = async (req, res) => {
    try {
        const { event_id, tickets_booked } = req.body;
        // 1. Validation
        if (!Number.isInteger(event_id) ||
            event_id <= 0 ||
            !Number.isInteger(tickets_booked) ||
            tickets_booked <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid event_id and tickets_booked are required",
            });
        }
        // 2. Logged-in user ID
        const attendeeId = req.user.id;
        // 3. Service call
        const result = await bookingService.createBookingIntoDB(event_id, tickets_booked, attendeeId);
        // 4. Response
        return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0],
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
const getMyBookings = async (req, res) => {
    try {
        // 1. Logged-in User ID
        const userId = req.user.id;
        // 2. Service call
        const result = await bookingService.getMyBookingsFromDB(userId);
        // 3. Success response
        return res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};
const cancelBooking = async (req, res) => {
    try {
        // 1. Booking ID নেওয়া
        const bookingId = Number(req.params.id);
        // 2. ID Validation
        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID",
            });
        }
        // 3. Logged-in User ID
        const userId = req.user.id;
        // 4. Service Call
        const result = await bookingService.cancelBookingFromDB(bookingId, userId);
        // 5. Success Response
        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result.rows[0],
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
export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking,
};
//# sourceMappingURL=booking.controller.js.map