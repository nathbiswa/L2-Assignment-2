import { type Request, type Response } from "express";
declare const loginUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const authController: {
    loginUser: typeof loginUser;
};
export {};
//# sourceMappingURL=auth.controller.d.ts.map