import { pool } from "../../db";
import bcrypt from "bcrypt";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizer_id: number) => {
  //   console.log(req.body);
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const available_seats = total_seats;
  // console.log(hashPassword);
  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );

  return result;
};

const getAllEventsFromDB = async (search?: string) => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  // Search query
  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;

    values.push(`%${search}%`);
  }

  // Newest events first
  query += `
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query, values);

  return result;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
      `,
    [id],
  );
  return result;
};

const updateEventIntoDB = async (
  payload: any,
  id: string,
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  // Step 1: Find already sold tickets
  const soldResult = await pool.query(
    `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    `,
    [id],
  );

  const sold = Number(soldResult.rows[0].sold);

  // Step 2: Calculate available seats
  let availableSeats;

  if (total_seats !== undefined) {
    availableSeats = total_seats - sold;

    if (availableSeats < 0) {
      throw new Error("Total seats cannot be less than tickets already sold");
    }
  }

  const result = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      availableSeats ?? null,
      price ?? null,
      id,
    ],
  );

  return result;
};

const deleteEventFromDB = async (id: string, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Step 1: Check event and owner
    const eventResult = await client.query(
      `
        SELECT *
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    );

    if (eventResult.rowCount === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    // Step 2: Check event owner
    if (eventResult.rows[0].organizer_id !== organizerId) {
      throw Object.assign(new Error("You are not the owner of this event"), {
        statusCode: 403,
      });
    }

    // Step 3: Check confirmed bookings
    const bookingResult = await client.query(
      `
        SELECT id
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
        LIMIT 1
      `,
      [id],
    );

    if (bookingResult.rowCount! > 0) {
      throw Object.assign(
        new Error("Cannot delete event with confirmed bookings"),
        { statusCode: 400 },
      );
    }

    // Step 4: Delete event
    const result = await client.query(
      `
        DELETE FROM events
        WHERE id = $1
        RETURNING *
      `,
      [id],
    );

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
