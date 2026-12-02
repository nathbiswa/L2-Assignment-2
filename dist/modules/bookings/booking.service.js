import { pool } from "../../db";
const createBookingIntoDB = async (eventId, ticketsBooked, attendeeId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // 1. Event খুঁজে বের করা এবং Lock করা
        const eventResult = await client.query(`SELECT
        id,
        organizer_id,
        date,
        available_seats,
        price,
        (date < CURRENT_DATE) AS has_passed
       FROM events
       WHERE id = $1
       FOR UPDATE`, [eventId]);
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
        const updateResult = await client.query(`UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2
       RETURNING id`, [ticketsBooked, eventId]);
        if (updateResult.rows.length === 0) {
            throw Object.assign(new Error("Unable to reserve seats"), {
                statusCode: 400,
            });
        }
        // 7. Booking তৈরি
        const bookingResult = await client.query(`INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        status
      )
      VALUES ($1, $2, $3, 'confirmed')
      RETURNING *`, [eventId, attendeeId, ticketsBooked]);
        // 8. Transaction সম্পন্ন
        await client.query("COMMIT");
        return bookingResult;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
const getMyBookingsFromDB = async (userId) => {
    const result = await pool.query(`SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings AS b
    JOIN events AS e
      ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`, [userId]);
    return result;
};
const cancelBookingFromDB = async (bookingId, userId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // 1. Booking খুঁজে বের করা
        const bookingCheck = await client.query(`SELECT id, event_id
       FROM bookings
       WHERE id = $1`, [bookingId]);
        if (bookingCheck.rows.length === 0) {
            throw Object.assign(new Error("Booking not found"), {
                statusCode: 404,
            });
        }
        const eventId = bookingCheck.rows[0].event_id;
        // 2. Event Row Lock করা
        const eventResult = await client.query(`SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`, [eventId]);
        if (eventResult.rows.length === 0) {
            throw Object.assign(new Error("Event not found"), {
                statusCode: 404,
            });
        }
        // 3. Booking Row Lock করা
        const bookingResult = await client.query(`SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`, [bookingId]);
        const booking = bookingResult.rows[0];
        // 4. Booking Owner Check
        if (Number(booking.attendee_id) !== userId) {
            throw Object.assign(new Error("You are not the owner of this booking"), {
                statusCode: 403,
            });
        }
        // 5. Already Cancelled Check
        if (booking.status === "cancelled") {
            throw Object.assign(new Error("Booking is already cancelled"), {
                statusCode: 409,
            });
        }
        // 6. Event Date Check
        const dateResult = await client.query(`SELECT (date < CURRENT_DATE) AS has_passed
       FROM events
       WHERE id = $1`, [eventId]);
        if (dateResult.rows[0].has_passed) {
            throw Object.assign(new Error("Cannot cancel booking after event date has passed"), { statusCode: 400 });
        }
        // 7. Event-এর Available Seats ফেরত দেওয়া
        await client.query(`UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`, [booking.tickets_booked, eventId]);
        // 8. Booking Status Cancel করা
        const result = await client.query(`UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`, [bookingId]);
        // 9. Transaction Complete
        await client.query("COMMIT");
        return result;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
export const bookingService = {
    createBookingIntoDB,
    getMyBookingsFromDB,
    cancelBookingFromDB,
};
//# sourceMappingURL=booking.service.js.map