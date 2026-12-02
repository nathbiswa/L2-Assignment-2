import type { IEvent } from "./event.interface";
declare const createEventIntoDB: (payload: IEvent, organizer_id: number) => Promise<import("pg").QueryResult<any>>;
declare const getAllEventsFromDB: (search?: string) => Promise<import("pg").QueryResult<any>>;
declare const getSingleEventFromDB: (id: string) => Promise<import("pg").QueryResult<any>>;
declare const updateEventIntoDB: (payload: any, id: string, organizerId: number) => Promise<import("pg").QueryResult<any>>;
declare const deleteEventFromDB: (id: string, organizerId: number) => Promise<import("pg").QueryResult<any>>;
export declare const eventService: {
    createEventIntoDB: typeof createEventIntoDB;
    getAllEventsFromDB: typeof getAllEventsFromDB;
    getSingleEventFromDB: typeof getSingleEventFromDB;
    updateEventIntoDB: typeof updateEventIntoDB;
    deleteEventFromDB: typeof deleteEventFromDB;
};
export {};
//# sourceMappingURL=event.service.d.ts.map