import type { userType } from "./user.interface";
declare const createUserIntoDB: (payload: userType) => Promise<import("pg").QueryResult<any>>;
export declare const userService: {
    createUserIntoDB: typeof createUserIntoDB;
};
export {};
//# sourceMappingURL=user.service.d.ts.map