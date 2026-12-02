declare const createBookingIntoDB: (eventId: number, ticketsBooked: number, attendeeId: number) => Promise<import("pg").QueryResult<any>>;
declare const getMyBookingsFromDB: (userId: number) => Promise<import("pg").QueryResult<any>>;
declare const cancelBookingFromDB: (bookingId: number, userId: number) => Promise<import("pg").QueryResult<any>>;
export declare const bookingService: {
    createBookingIntoDB: typeof createBookingIntoDB;
    getMyBookingsFromDB: typeof getMyBookingsFromDB;
    cancelBookingFromDB: typeof cancelBookingFromDB;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map