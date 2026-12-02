import type { NextFunction, Request, Response } from "express";
declare const auth: (...roles: string[]) => (req: Request, res: Response, next: NextFunction) => Promise<void | Response<any, Record<string, any>>>;
export default auth;
//# sourceMappingURL=auth.d.ts.map