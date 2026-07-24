import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

type JwtPayload = {
  id: number;
  nama: string;
  email: string;
  role: "admin" | "operator" | "viewer";
};

const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      message: "Token tidak tersedia",
    });
  }

  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Format token tidak valid",
    });
  }

  const token = authorization.split(" ")[1];

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as JwtPayload;

    req.user = {
      id: decoded.id,
      nama: decoded.nama,
      email: decoded.email,
      role: decoded.role,
    };

    next();

  } catch (err) {

    return res.status(401).json({
      message: "Token tidak valid atau sudah kedaluwarsa",
    });

  }
};

export default verifyToken;