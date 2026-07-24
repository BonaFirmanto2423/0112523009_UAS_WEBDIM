import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import db from "../config/database";

type UserRole =
  | "admin"
  | "operator"
  | "viewer";

interface UserRow extends RowDataPacket {
  id: number;
  nama: string;
  email: string;
  role: UserRole;
}

interface ExistingUserRow
  extends RowDataPacket {
  id: number;
}

const allowedRoles: UserRole[] = [
  "admin",
  "operator",
  "viewer",
];

export const getAllUsers = async (
  _req: Request,
  res: Response
) => {
  try {
    const [users] =
      await db.execute<UserRow[]>(
        `
        SELECT
          id,
          nama,
          email,
          role
        FROM users
        ORDER BY id DESC
        `
      );

    return res.status(200).json({
      data: users,
    });
  } catch (error) {
    console.error(
      "GET ALL USERS ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil data user",
    });
  }
};

export const createUser = async (
  req: Request,
  res: Response
) => {
  try {
    const nama = String(
      req.body.nama || ""
    ).trim();

    const email = String(
      req.body.email || ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      req.body.password || ""
    );

    const role = req.body
      .role as UserRole;

    if (
      !nama ||
      !email ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        message:
          "Semua data wajib diisi",
      });
    }

    if (
      !allowedRoles.includes(role)
    ) {
      return res.status(400).json({
        message: "Role tidak valid",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message:
          "Password minimal 6 karakter",
      });
    }

    const [existingUsers] =
      await db.execute<
        ExistingUserRow[]
      >(
        `
        SELECT id
        FROM users
        WHERE email = ?
        LIMIT 1
        `,
        [email]
      );

    if (
      existingUsers.length > 0
    ) {
      return res.status(409).json({
        message:
          "Email sudah digunakan",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        INSERT INTO users
        (
          nama,
          email,
          password,
          role
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          nama,
          email,
          hashedPassword,
          role,
        ]
      );

    return res.status(201).json({
      message:
        "User berhasil ditambahkan",
      data: {
        id: result.insertId,
        nama,
        email,
        role,
      },
    });
  } catch (error) {
    console.error(
      "CREATE USER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menambahkan user",
    });
  }
};

export const updateUser = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(
      req.params.id
    );

    const nama = String(
      req.body.nama || ""
    ).trim();

    const email = String(
      req.body.email || ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      req.body.password || ""
    );

    const role = req.body
      .role as UserRole;

    if (
      Number.isNaN(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({
        message:
          "ID user tidak valid",
      });
    }

    if (!nama || !email || !role) {
      return res.status(400).json({
        message:
          "Nama, email, dan role wajib diisi",
      });
    }

    if (
      !allowedRoles.includes(role)
    ) {
      return res.status(400).json({
        message: "Role tidak valid",
      });
    }

    const [existingUsers] =
      await db.execute<
        ExistingUserRow[]
      >(
        `
        SELECT id
        FROM users
        WHERE email = ?
          AND id <> ?
        LIMIT 1
        `,
        [email, userId]
      );

    if (
      existingUsers.length > 0
    ) {
      return res.status(409).json({
        message:
          "Email sudah digunakan oleh user lain",
      });
    }

    let result: ResultSetHeader;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          message:
            "Password minimal 6 karakter",
        });
      }

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      [result] =
        await db.execute<ResultSetHeader>(
          `
          UPDATE users
          SET
            nama = ?,
            email = ?,
            password = ?,
            role = ?
          WHERE id = ?
          `,
          [
            nama,
            email,
            hashedPassword,
            role,
            userId,
          ]
        );
    } else {
      [result] =
        await db.execute<ResultSetHeader>(
          `
          UPDATE users
          SET
            nama = ?,
            email = ?,
            role = ?
          WHERE id = ?
          `,
          [
            nama,
            email,
            role,
            userId,
          ]
        );
    }

    if (
      result.affectedRows === 0
    ) {
      return res.status(404).json({
        message:
          "User tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "User berhasil diperbarui",
    });
  } catch (error) {
    console.error(
      "UPDATE USER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal memperbarui user",
    });
  }
};

export const deleteUser = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(
      req.params.id
    );

    if (
      Number.isNaN(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({
        message:
          "ID user tidak valid",
      });
    }

    if (
      userId === req.user?.id
    ) {
      return res.status(400).json({
        message:
          "Akun sendiri tidak dapat dihapus",
      });
    }

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        DELETE FROM users
        WHERE id = ?
        `,
        [userId]
      );

    if (
      result.affectedRows === 0
    ) {
      return res.status(404).json({
        message:
          "User tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "User berhasil dihapus",
    });
  } catch (error) {
    console.error(
      "DELETE USER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menghapus user",
    });
  }
};

export const resetPassword = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(
      req.params.id
    );

    const passwordBaru = String(
      req.body.password_baru || ""
    );

    if (
      Number.isNaN(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({
        message:
          "ID user tidak valid",
      });
    }

    if (
      !passwordBaru ||
      passwordBaru.length < 6
    ) {
      return res.status(400).json({
        message:
          "Password baru minimal 6 karakter",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        passwordBaru,
        10
      );

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        UPDATE users
        SET password = ?
        WHERE id = ?
        `,
        [
          hashedPassword,
          userId,
        ]
      );

    if (
      result.affectedRows === 0
    ) {
      return res.status(404).json({
        message:
          "User tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "Password berhasil direset",
    });
  } catch (error) {
    console.error(
      "RESET PASSWORD ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mereset password",
    });
  }
};