export interface IEvent {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
}
export interface IEventWithOrganizer extends IEvent {
    organizer_id: number;
}
//# sourceMappingURL=event.interface.d.ts.map