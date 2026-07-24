import { NextFunction, Request, Response } from "express";

type Role = "admin" | "operator" | "viewer";

const authorizeRole = (...roles: Role[]) => {

  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    if (!req.user) {
      return res.status(401).json({
        message: "User belum login",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Anda tidak memiliki hak akses",
      });
    }

    next();
  };
};

export default authorizeRole;