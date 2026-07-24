import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { RowDataPacket } from "mysql2";

import db from "../config/database";

interface UserRow extends RowDataPacket {
  id: number;
  nama: string;
  email: string;
  password: string;
  role: "admin" | "operator" | "viewer";
}

export const register = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      nama,
      email,
      password,
    } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password minimal 6 karakter",
      });
    }

    const [existingUsers] = await db.execute<UserRow[]>(
      `
      SELECT id
      FROM users
      WHERE email = ?
      LIMIT 1
      `,
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "Email sudah digunakan",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    await db.execute(
      `
      INSERT INTO users
      (
        nama,
        email,
        password,
        role
      )
      VALUES
      (
        ?,
        ?,
        ?,
        ?
      )
      `,
      [
        nama,
        email,
        hashedPassword,
        "viewer",
      ]
    );

    return res.status(201).json({
      message: "Registrasi berhasil",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Registrasi gagal",
    });
  }
};

export const login = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi",
      });
    }

    const [users] = await db.execute<UserRow[]>(
      `
      SELECT
        id,
        nama,
        email,
        password,
        role
      FROM users
      WHERE email = ?
      LIMIT 1
      `,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    const user = users[0];

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    const payload = {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET as string,
      {
        expiresIn: "8h",
      }
    );

    return res.status(200).json({
      message: "Login berhasil",
      token,
      user: payload,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Login gagal",
    });
  }
};

export const getMe = async (
  req: Request,
  res: Response
) => {
  return res.status(200).json({
    user: req.user,
  });
};

export const logout = async (
  _req: Request,
  res: Response
) => {
  return res.status(200).json({
    message: "Logout berhasil",
  });
};