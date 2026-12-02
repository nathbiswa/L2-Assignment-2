import { Pool } from "pg";
import config from "../config";
export const pool = new Pool({
    connectionString: config.connection_string,
});
export const initDB = async () => {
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
    }
    catch (error) {
        console.log(error);
    }
};
//# sourceMappingURL=index.js.map