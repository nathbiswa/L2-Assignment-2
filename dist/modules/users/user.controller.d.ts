import type { Request, Response } from "express";
declare const createUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const userController: {
    createUser: typeof createUser;
};
export {};
//# sourceMappingURL=user.controller.d.ts.map