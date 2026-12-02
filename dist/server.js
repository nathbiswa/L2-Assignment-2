
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/modules/users/user.route.ts
import { Router } from "express";

// src/db/index.ts
import { Pool } from "pg";

// src/config/index.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET
};
var config_default = config;

// src/db/index.ts
var pool = new Pool({
  connectionString: config_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
          CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL DEFAULT 'attendee' CHECK (role IN ('organizer', 'attendee')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );
        `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date TIMESTAMP NOT NULL,
        location TEXT NOT NULL,
        total_seats INTEGER NOT NULL CHECK (total_seats > 0), 
        available_seats INTEGER NOT NULL CHECK
        (available_seats >= 0 AND available_seats <= total_seats),
        price NUMERIC(10,2) NOT NULL
        CHECK (price >= 0),
        organizer_id INTEGER NOT NULL
        REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
  CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  event_id INTEGER NOT NULL
  REFERENCES events(id) ON DELETE CASCADE,
  attendee_id INTEGER NOT NULL
  REFERENCES users(id),
  tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
  total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
  );
`);
    await pool.query(`
  CREATE OR REPLACE FUNCTION calculate_booking_total_price()
  RETURNS TRIGGER AS $$
  DECLARE
    event_price NUMERIC(10,2);
  BEGIN
    SELECT price INTO event_price
    FROM events
    WHERE id = NEW.event_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Event not found';
    END IF;

    NEW.total_price := NEW.tickets_booked * event_price;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;
`);
    await pool.query(`
  DROP TRIGGER IF EXISTS booking_total_price_trigger ON bookings;

  CREATE TRIGGER booking_total_price_trigger
  BEFORE INSERT OR UPDATE OF event_id, tickets_booked
  ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION calculate_booking_total_price();
`);
    await pool.query(`
  CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;
`);
    await pool.query(`
  DROP TRIGGER IF EXISTS event_updated_at_trigger ON events;

  CREATE TRIGGER event_updated_at_trigger
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
`);
    await pool.query(`
  DROP TRIGGER IF EXISTS booking_updated_at_trigger ON bookings;

  CREATE TRIGGER booking_updated_at_trigger
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
`);
    await pool.query(`
  CREATE OR REPLACE FUNCTION prevent_event_delete_with_confirmed_bookings()
  RETURNS TRIGGER AS $$
  BEGIN
    IF EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = OLD.id
      AND status = 'confirmed'
    ) THEN
      RAISE EXCEPTION 'Cannot delete event with confirmed bookings';
    END IF;

    RETURN OLD;
  END;
  $$ LANGUAGE plpgsql;
`);
    await pool.query(`
  DROP TRIGGER IF EXISTS prevent_event_delete_trigger ON events;

  CREATE TRIGGER prevent_event_delete_trigger
  BEFORE DELETE ON events
  FOR EACH ROW
  EXECUTE FUNCTION prevent_event_delete_with_confirmed_bookings();
`);
    console.log("Database connected successfully !");
  } catch (error) {
    console.log(error);
  }
};

// src/modules/users/user.service.ts
import bcrypt from "bcrypt";
var createUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload;
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
  INSERT INTO users(name, email, password, role ) VALUES
  ($1,$2,$3,$4) RETURNING *
  `,
    [name, email, hashPassword, role]
  );
  delete result.rows[0].password;
  return result;
};
var userService = {
  createUserIntoDB
};

// src/modules/users/user.controller.ts
var createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existUser = await pool.query(`SELECT * FROM users WHERE email = $1`, [
      email
    ]);
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "validation failure"
      });
    }
    if (existUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }
    const result = await userService.createUserIntoDB(req.body);
    return res.status(201).json({
      success: "true",
      message: "User created successfull",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var userController = {
  createUser
};

// src/modules/users/user.route.ts
var router = Router();
var userRouter = router;
router.post("/signup", userController.createUser);

// src/modules/auth/auth.route.ts
import { Router as Router2 } from "express";

// src/modules/auth/auth.controller.ts
import "express";

// src/modules/auth/auth.service.ts
import jwt from "jsonwebtoken";
import bcrypt2 from "bcrypt";
var loginUserIntoDB = async (payload) => {
  const { email, password } = payload;
  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email]
  );
  if (user.rowCount === 0) {
    throw new Error("Invalide rowcount creadencial !!");
  }
  const matchPassword = await bcrypt2.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new Error("Invalide password match creadencial !!");
  }
  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email
  };
  const token = jwt.sign(jwtPayload, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });
  delete user.rows[0].password;
  return { token, user: user.rows[0] };
};
var authService = {
  loginUserIntoDB
};

// src/modules/auth/auth.controller.ts
var loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Validation failure"
      });
    }
    const result = await authService.loginUserIntoDB(req.body);
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }
    return res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var authController = {
  loginUser
};

// src/modules/auth/auth.route.ts
var route = Router2();
route.post("/login", authController.loginUser);
var authRoute = route;
var auth_route_default = authRoute;

// src/modules/event/user.route.ts
import { Router as Router3 } from "express";

// src/modules/event/event.service.ts
import "bcrypt";
var createEventIntoDB = async (payload, organizer_id) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const available_seats = total_seats;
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
      organizer_id
    ]
  );
  return result;
};
var getAllEventsFromDB = async (search) => {
  let query = `
    SELECT *
    FROM events
  `;
  const values = [];
  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;
    values.push(`%${search}%`);
  }
  query += `
    ORDER BY created_at DESC
  `;
  const result = await pool.query(query, values);
  return result;
};
var getSingleEventFromDB = async (id) => {
  const result = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
      `,
    [id]
  );
  return result;
};
var updateEventIntoDB = async (payload, id, organizerId) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const soldResult = await pool.query(
    `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    `,
    [id]
  );
  const sold = Number(soldResult.rows[0].sold);
  let availableSeats;
  if (total_seats !== void 0) {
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
      id
    ]
  );
  return result;
};
var deleteEventFromDB = async (id, organizerId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `
        SELECT *
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [id]
    );
    if (eventResult.rowCount === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404
      });
    }
    if (eventResult.rows[0].organizer_id !== organizerId) {
      throw Object.assign(new Error("You are not the owner of this event"), {
        statusCode: 403
      });
    }
    const bookingResult = await client.query(
      `
        SELECT id
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
        LIMIT 1
      `,
      [id]
    );
    if (bookingResult.rowCount > 0) {
      throw Object.assign(
        new Error("Cannot delete event with confirmed bookings"),
        { statusCode: 400 }
      );
    }
    const result = await client.query(
      `
        DELETE FROM events
        WHERE id = $1
        RETURNING *
      `,
      [id]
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
var eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id
    } = req.body;
    if (!title || !description || !category || !date || !location || total_seats === void 0 || price === void 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failure: All fields are required"
      });
    }
    if (typeof title !== "string" || typeof description !== "string" || typeof category !== "string" || typeof location !== "string" || typeof date !== "string" || typeof total_seats !== "number" || typeof price !== "number") {
      return res.status(400).json({
        success: false,
        message: "Invalid data types"
      });
    }
    if (!title.trim() || !description.trim() || !category.trim() || !location.trim() || Number.isNaN(Date.parse(date)) || !Number.isInteger(total_seats) || total_seats <= 0 || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event information"
      });
    }
    const organizerId = req.user.id;
    const result = await eventService.createEventIntoDB(
      {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
        location: location.trim(),
        total_seats,
        price
      },
      organizerId
    );
    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
var getAllEvents = async (req, res) => {
  try {
    const search = req.query.search;
    const result = await eventService.getAllEventsFromDB(search);
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var getSingleEvent = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    const result = await eventService.getSingleEventFromDB(id.toString());
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var updateEvent = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide event information"
      });
    }
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price"
    ];
    const fields = Object.keys(req.body);
    const invalidFields = fields.filter(
      (field) => !allowedFields.includes(field)
    );
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid update fields",
        fields: invalidFields
      });
    }
    const organizerId = req.user.id;
    const result = await eventService.updateEventIntoDB(
      req.body,
      id.toString(),
      organizerId
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    if (error.message === "Total seats cannot be less than tickets already sold") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal server error"
    });
  }
};
var deleteEvent = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    const organizerId = req.user.id;
    await eventService.deleteEventFromDB(id.toString(), organizerId);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    console.log(error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
};
var eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};

// src/middlewares/auth.ts
import jwt2 from "jsonwebtoken";
var auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!"
        });
      }
      const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Token is required"
        });
      }
      const decoded = jwt2.verify(token, config_default.jwt_secret);
      const user = await pool.query("SELECT * FROM users WHERE id = $1", [
        decoded.id
      ]);
      if (user.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: "User not found"
        });
      }
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden! You are not authorized"
        });
      }
      req.user = {
        id: user.rows[0].id,
        role: user.rows[0].role
      };
      return next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token"
      });
    }
  };
};
var auth_default = auth;

// src/modules/event/user.route.ts
var router2 = Router3();
router2.post("/", auth_default("organizer"), eventController.createEvent);
router2.get("/", eventController.getAllEvents);
router2.get("/:id", eventController.getSingleEvent);
router2.patch("/:id", auth_default("organizer"), eventController.updateEvent);
router2.delete("/:id", auth_default("organizer"), eventController.deleteEvent);
var eventRouter = router2;
var user_route_default = eventRouter;

// src/middlewares/logger.ts
import fs from "fs";
var logger = (req, res, next) => {
  const log = `
Method: ${req.method} | URL: ${req.url} | Time: ${Date.now()}
`;
  fs.appendFile("logger.txt", log, (error) => {
  });
  next();
};
var logger_default = logger;

// src/modules/bookings/booking.route.ts
import { Router as Router4 } from "express";

// src/modules/bookings/booking.service.ts
var createBookingIntoDB = async (eventId, ticketsBooked, attendeeId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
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
      [eventId]
    );
    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404
      });
    }
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) === attendeeId) {
      throw Object.assign(new Error("Organizer cannot book their own event"), {
        statusCode: 403
      });
    }
    if (event.has_passed) {
      throw Object.assign(new Error("Event date has already passed"), {
        statusCode: 400
      });
    }
    if (Number(event.available_seats) < ticketsBooked) {
      throw Object.assign(new Error("Insufficient seats available"), {
        statusCode: 400
      });
    }
    const updateResult = await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2
       RETURNING id`,
      [ticketsBooked, eventId]
    );
    if (updateResult.rows.length === 0) {
      throw Object.assign(new Error("Unable to reserve seats"), {
        statusCode: 400
      });
    }
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        status
      )
      VALUES ($1, $2, $3, 'confirmed')
      RETURNING *`,
      [eventId, attendeeId, ticketsBooked]
    );
    await client.query("COMMIT");
    return bookingResult;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var getMyBookingsFromDB = async (userId) => {
  const result = await pool.query(
    `SELECT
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
    ORDER BY b.created_at DESC`,
    [userId]
  );
  return result;
};
var cancelBookingFromDB = async (bookingId, userId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const bookingCheck = await client.query(
      `SELECT id, event_id
       FROM bookings
       WHERE id = $1`,
      [bookingId]
    );
    if (bookingCheck.rows.length === 0) {
      throw Object.assign(new Error("Booking not found"), {
        statusCode: 404
      });
    }
    const eventId = bookingCheck.rows[0].event_id;
    const eventResult = await client.query(
      `SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );
    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404
      });
    }
    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );
    const booking = bookingResult.rows[0];
    if (Number(booking.attendee_id) !== userId) {
      throw Object.assign(new Error("You are not the owner of this booking"), {
        statusCode: 403
      });
    }
    if (booking.status === "cancelled") {
      throw Object.assign(new Error("Booking is already cancelled"), {
        statusCode: 409
      });
    }
    const dateResult = await client.query(
      `SELECT (date < CURRENT_DATE) AS has_passed
       FROM events
       WHERE id = $1`,
      [eventId]
    );
    if (dateResult.rows[0].has_passed) {
      throw Object.assign(
        new Error("Cannot cancel booking after event date has passed"),
        { statusCode: 400 }
      );
    }
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, eventId]
    );
    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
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
var bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingFromDB
};

// src/modules/bookings/booking.controller.ts
var createBooking = async (req, res) => {
  try {
    const { event_id, tickets_booked } = req.body;
    if (!Number.isInteger(event_id) || event_id <= 0 || !Number.isInteger(tickets_booked) || tickets_booked <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked are required"
      });
    }
    const attendeeId = req.user.id;
    const result = await bookingService.createBookingIntoDB(
      event_id,
      tickets_booked,
      attendeeId
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
};
var getMyBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await bookingService.getMyBookingsFromDB(userId);
    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
};
var cancelBooking = async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }
    const userId = req.user.id;
    const result = await bookingService.cancelBookingFromDB(bookingId, userId);
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
};
var bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking
};

// src/modules/bookings/booking.route.ts
var router3 = Router4();
router3.post(
  "/",
  auth_default("attendee", "organizer"),
  bookingController.createBooking
);
router3.get("/", auth_default(), bookingController.getMyBookings);
router3.patch("/:id/cancel", auth_default(), bookingController.cancelBooking);
var bookingRouter = router3;
var booking_route_default = bookingRouter;

// src/middlewares/globalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
};
var globalErrorHandler_default = globalErrorHandler;

// src/app.ts
import cors from "cors";
var app = express();
var corsOptions = {
  origin: ["http://localhost:5000"],
  optionsSuccessStatus: 200
  // some legacy browsers (IE11, various SmartTVs) choke on 204
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger_default);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "This is my secend assignment for Level 2 Backend Architecture",
    author: "Admin"
  });
});
app.use("/api/v1/auth", userRouter);
app.use("/api/v1/auth", auth_route_default);
app.use("/api/v1/events", user_route_default);
app.use("/api/v1/bookings", booking_route_default);
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var main = async () => {
  initDB();
  app_default.listen(config_default.port, () => {
    console.log(`Server running is on port: ${config_default.port}`);
  });
};
main();
//# sourceMappingURL=server.js.map