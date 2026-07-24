import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import db from "../config/database";

interface MahasiswaRow extends RowDataPacket {
  id: number;
  nim: string;
  nama: string;
  prodi_id: number;
  nama_prodi: string;
  kode_prodi: string;
  angkatan: number;
  foto: string | null;
}

interface CountRow extends RowDataPacket {
  total: number;
}

export const getAllMahasiswa = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Math.max(
      Number(req.query.page) || 1,
      1
    );

    const limit = Math.max(
      Number(req.query.limit) || 10,
      1
    );

    const offset = (page - 1) * limit;

    const search = String(
      req.query.search || ""
    ).trim();

    const prodiId = String(
      req.query.prodi_id || ""
    ).trim();

    const angkatan = String(
      req.query.angkatan || ""
    ).trim();

    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (search) {
      conditions.push(
        "(m.nim LIKE ? OR m.nama LIKE ?)"
      );

      params.push(
        `%${search}%`,
        `%${search}%`
      );
    }

    if (prodiId) {
      conditions.push("m.prodi_id = ?");
      params.push(Number(prodiId));
    }

    if (angkatan) {
      conditions.push("m.angkatan = ?");
      params.push(Number(angkatan));
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const [countRows] =
      await db.execute<CountRow[]>(
        `
        SELECT COUNT(*) AS total
        FROM mahasiswa m
        ${whereClause}
        `,
        params
      );

    const total = Number(
      countRows[0]?.total || 0
    );

    const lastPage = Math.max(
      Math.ceil(total / limit),
      1
    );

    const [rows] =
      await db.execute<MahasiswaRow[]>(
        `
        SELECT
          m.id,
          m.nim,
          m.nama,
          m.prodi_id,
          p.nama AS nama_prodi,
          p.kode AS kode_prodi,
          m.angkatan,
          m.foto
        FROM mahasiswa m
        INNER JOIN prodi p
          ON p.id = m.prodi_id
        ${whereClause}
        ORDER BY m.id DESC
        LIMIT ${limit}
        OFFSET ${offset}
        `,
        params
      );

    return res.status(200).json({
      data: rows,
      total,
      current_page: page,
      last_page: lastPage,
      per_page: limit,
    });
  } catch (error) {
    console.error(
      "GET MAHASISWA ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil data mahasiswa",
    });
  }
};

export const getMahasiswaById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const [rows]: any = await db.query(
      `
      SELECT

      m.*,

      p.nama as nama_prodi,

      p.kode

      FROM mahasiswa m

      JOIN prodi p

      ON p.id=m.prodi_id

      WHERE m.id=?

      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa tidak ditemukan",
      });
    }

    const mahasiswa = rows[0];

    mahasiswa.foto = mahasiswa.foto
      ? `http://localhost:3000/uploads/mahasiswa/${mahasiswa.foto}`
      : null;

    res.json({
      success: true,
      data: mahasiswa,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan",
    });
  }
};

export const createMahasiswa = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      nim,
      nama,
      prodi_id,
      angkatan,
    } = req.body;

    const foto = req.file
      ? req.file.filename
      : null;

    await db.query(
      `
      INSERT INTO mahasiswa
      (
        nim,
        nama,
        prodi_id,
        angkatan,
        foto
      )
      VALUES
      (
        ?,
        ?,
        ?,
        ?,
        ?
      )
      `,
      [
        nim,
        nama,
        prodi_id,
        angkatan,
        foto,
      ]
    );

    res.json({
      success: true,
      message: "Mahasiswa berhasil ditambahkan",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Gagal menambah mahasiswa",
    });
  }
};

export const updateMahasiswa = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const {
      nim,
      nama,
      prodi_id,
      angkatan,
    } = req.body;

    const [oldData]: any = await db.query(
      `
      SELECT *
      FROM mahasiswa
      WHERE id=?
      `,
      [id]
    );

    if (oldData.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa tidak ditemukan",
      });
    }

    let foto = oldData[0].foto;

    if (req.file) {
      foto = req.file.filename;
    }

    await db.query(
      `
      UPDATE mahasiswa
      SET
        nim=?,
        nama=?,
        prodi_id=?,
        angkatan=?,
        foto=?
      WHERE id=?
      `,
      [
        nim,
        nama,
        prodi_id,
        angkatan,
        foto,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Mahasiswa berhasil diupdate",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Gagal mengupdate mahasiswa",
    });

  }
};

export const deleteMahasiswa = async (
  req: Request,
  res: Response
) => {

  try {

    const { id } = req.params;

    const [rows]: any = await db.query(
      `
      SELECT *
      FROM mahasiswa
      WHERE id=?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa tidak ditemukan",
      });
    }

    await db.query(
      `
      DELETE FROM mahasiswa
      WHERE id=?
      `,
      [id]
    );

    res.json({
      success: true,
      message: "Mahasiswa berhasil dihapus",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Gagal menghapus mahasiswa",
    });

  }
};