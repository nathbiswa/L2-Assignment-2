export interface IBooking {
    id?: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price?: number;
    status?: "confirmed" | "cancelled";
    created_at?: Date;
    updated_at?: Date;
}
//# sourceMappingURL=booking.interface.d.ts.map