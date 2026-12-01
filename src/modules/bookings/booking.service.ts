import { pool } from "../../db";

const createBookingIntoDB = async (
  eventId: number,
  ticketsBooked: number,
  attendeeId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Event খুঁজে বের করা এবং Lock করা
    const eventResult = await client.query(
      `SELECT
        id,
        organizer_id,
        date,
        available_seats,
        price,
        (date < CURRENT_DATE) AS has_passed
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    // 2. Event পাওয়া না গেলে
    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 3. Organizer নিজের Event বুক করতে পারবে না
    if (Number(event.organizer_id) === attendeeId) {
      throw Object.assign(new Error("Organizer cannot book their own event"), {
        statusCode: 403,
      });
    }

    // 4. Event-এর Date পার হয়ে গেলে
    if (event.has_passed) {
      throw Object.assign(new Error("Event date has already passed"), {
        statusCode: 400,
      });
    }

    // 5. Available Seats পরীক্ষা
    if (Number(event.available_seats) < ticketsBooked) {
      throw Object.assign(new Error("Insufficient seats available"), {
        statusCode: 400,
      });
    }

    // 6. Available Seats কমানো
    const updateResult = await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2
       RETURNING id`,
      [ticketsBooked, eventId],
    );

    if (updateResult.rows.length === 0) {
      throw Object.assign(new Error("Unable to reserve seats"), {
        statusCode: 400,
      });
    }

    // 7. Booking তৈরি
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        status
      )
      VALUES ($1, $2, $3, 'confirmed')
      RETURNING *`,
      [eventId, attendeeId, ticketsBooked],
    );

    // 8. Transaction সম্পন্ন
    await client.query("COMMIT");

    return bookingResult;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
};
