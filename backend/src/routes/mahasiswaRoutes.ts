import { Router } from "express";

import {
  getAllMahasiswa,
  getMahasiswaById,
  createMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "../controllers/mahasiswaController";

import verifyToken from "../middlewares/authMiddleware";
import authorizeRole from "../middlewares/roleMiddleware";
import upload from "../middlewares/uploadMiddleware";


const router = Router();

/*
|--------------------------------------------------------------------------
| GET
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  verifyToken,
  getAllMahasiswa
);

router.get(
  "/:id",
  verifyToken,
  getMahasiswaById
);

/*
|--------------------------------------------------------------------------
| POST
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  verifyToken,
  authorizeRole("admin", "operator"),
  upload.single("foto"),
  createMahasiswa
);

/*
|--------------------------------------------------------------------------
| PUT
|--------------------------------------------------------------------------
*/

router.put(
  "/:id",
  verifyToken,
  authorizeRole("admin", "operator"),
  upload.single("foto"),
  updateMahasiswa
);

/*
|--------------------------------------------------------------------------
| DELETE
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  verifyToken,
  authorizeRole("admin"),
  deleteMahasiswa
);

export default router;