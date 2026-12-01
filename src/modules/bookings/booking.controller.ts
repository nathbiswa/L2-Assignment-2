import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const { event_id, tickets_booked } = req.body;

    // 1. Validation
    if (
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked are required",
      });
    }

    // 2. Logged-in user ID
    const attendeeId = req.user!.id;

    // 3. Service call
    const result = await bookingService.createBookingIntoDB(
      event_id,
      tickets_booked,
      attendeeId,
    );

    // 4. Response
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    console.log(error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const bookingController = {
  createBooking,
};
