import { Request, Response } from "express";
import {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import db from "../config/database";

interface ProdiRow extends RowDataPacket {
  id: number;
  kode: string;
  nama: string;
}

interface ExistingProdiRow extends RowDataPacket {
  id: number;
}

export const getAllProdi = async (
  _req: Request,
  res: Response
) => {
  try {
    const [rows] = await db.execute<ProdiRow[]>(
      `
      SELECT
        id,
        kode,
        nama
      FROM prodi
      ORDER BY nama ASC
      `
    );

    return res.status(200).json({
      data: rows,
    });
  } catch (error) {
    console.error("GET PRODI ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data prodi",
    });
  }
};

export const createProdi = async (
  req: Request,
  res: Response
) => {
  try {
    const kode = String(
      req.body.kode || ""
    )
      .trim()
      .toUpperCase();

    const nama = String(
      req.body.nama || ""
    ).trim();

    if (!kode || !nama) {
      return res.status(400).json({
        message: "Kode dan nama prodi wajib diisi",
      });
    }

    if (kode.length > 10) {
      return res.status(400).json({
        message: "Kode prodi maksimal 10 karakter",
      });
    }

    const [existingRows] =
      await db.execute<ExistingProdiRow[]>(
        `
        SELECT id
        FROM prodi
        WHERE kode = ?
           OR nama = ?
        LIMIT 1
        `,
        [kode, nama]
      );

    if (existingRows.length > 0) {
      return res.status(409).json({
        message:
          "Kode atau nama program studi sudah digunakan",
      });
    }

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        INSERT INTO prodi
        (
          kode,
          nama
        )
        VALUES (?, ?)
        `,
        [kode, nama]
      );

    return res.status(201).json({
      message: "Program studi berhasil ditambahkan",
      data: {
        id: result.insertId,
        kode,
        nama,
      },
    });
  } catch (error) {
    console.error("CREATE PRODI ERROR:", error);

    return res.status(500).json({
      message: "Gagal menambah prodi",
    });
  }
};

export const updateProdi = async (
  req: Request,
  res: Response
) => {
  try {
    const prodiId = Number(req.params.id);

    const kode = String(
      req.body.kode || ""
    )
      .trim()
      .toUpperCase();

    const nama = String(
      req.body.nama || ""
    ).trim();

    if (
      Number.isNaN(prodiId) ||
      prodiId <= 0
    ) {
      return res.status(400).json({
        message: "ID prodi tidak valid",
      });
    }

    if (!kode || !nama) {
      return res.status(400).json({
        message: "Kode dan nama prodi wajib diisi",
      });
    }

    const [existingRows] =
      await db.execute<ExistingProdiRow[]>(
        `
        SELECT id
        FROM prodi
        WHERE
          (kode = ? OR nama = ?)
          AND id <> ?
        LIMIT 1
        `,
        [kode, nama, prodiId]
      );

    if (existingRows.length > 0) {
      return res.status(409).json({
        message:
          "Kode atau nama program studi sudah digunakan",
      });
    }

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        UPDATE prodi
        SET
          kode = ?,
          nama = ?
        WHERE id = ?
        `,
        [kode, nama, prodiId]
      );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Program studi tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Program studi berhasil diperbarui",
    });
  } catch (error) {
    console.error("UPDATE PRODI ERROR:", error);

    return res.status(500).json({
      message: "Gagal memperbarui prodi",
    });
  }
};

export const deleteProdi = async (
  req: Request,
  res: Response
) => {
  try {
    const prodiId = Number(req.params.id);

    if (
      Number.isNaN(prodiId) ||
      prodiId <= 0
    ) {
      return res.status(400).json({
        message: "ID prodi tidak valid",
      });
    }

    const [result] =
      await db.execute<ResultSetHeader>(
        `
        DELETE FROM prodi
        WHERE id = ?
        `,
        [prodiId]
      );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Program studi tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Program studi berhasil dihapus",
    });
  } catch (error: unknown) {
    console.error("DELETE PRODI ERROR:", error);

    const mysqlError = error as {
      code?: string;
    };

    if (
      mysqlError.code ===
      "ER_ROW_IS_REFERENCED_2"
    ) {
      return res.status(409).json({
        message:
          "Program studi masih digunakan oleh data mahasiswa",
      });
    }

    return res.status(500).json({
      message: "Gagal menghapus prodi",
    });
  }
};