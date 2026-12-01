// import type { Request, Response } from "express";

// import { pool } from "../../db";

// const eventUser = async (req: Request, res: Response) => {
//   try {
//     const { title, description, category, date, location, total_seats, price } =
//       req.body;
//     // const existUser = await pool.query(`SELECT * FROM users WHERE email = $1`, [
//     //   email,
//     // ]);

//     // if (!name || !email || !password) {
//     //   return res.status(400).json({
//     //     success: false,
//     //     message: "validation failure",
//     //   });
//     // }

//     // if (existUser.rows.length > 0) {
//     //   return res.status(409).json({
//     //     success: false,
//     //     message: "Email already registered",
//     //   });
//     // }

//     // const result = await userService.createUserIntoDB(req.body);

//     return res.status(201).json({
//       success: true,
//       message: "Event created successfull",
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// };

// export const eventController = {
//   eventUser,
// };

import type { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    } = req.body;

    // // 1. Validation
    // if (
    //   !title ||
    //   !description ||
    //   !category ||
    //   !date ||
    //   !location ||
    //   total_seats === undefined ||
    //   price === undefined
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Validation failure: All fields are required",
    //   });
    // }

    // // 2. Data Type Validation
    // if (
    //   typeof title !== "string" ||
    //   typeof description !== "string" ||
    //   typeof category !== "string" ||
    //   typeof location !== "string" ||
    //   typeof date !== "string" ||
    //   typeof total_seats !== "number" ||
    //   typeof price !== "number"
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Invalid data types",
    //   });
    // }

    // // 3. Business Validation
    // if (
    //   !title.trim() ||
    //   !description.trim() ||
    //   !category.trim() ||
    //   !location.trim() ||
    //   Number.isNaN(Date.parse(date)) ||
    //   !Number.isInteger(total_seats) ||
    //   total_seats <= 0 ||
    //   !Number.isFinite(price) ||
    //   price < 0
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Invalid event information",
    //   });
    // }

    // // 4. Get Organizer ID from JWT
    const organizerId = req.user!.id;

    // 5. Create Event
    const result = await eventService.createEventIntoDB(
      {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
        location: location.trim(),
        total_seats,
        price,
      },
      organizerId,
    );

    // 6. Success Response
    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const eventController = {
  createEvent,
};
