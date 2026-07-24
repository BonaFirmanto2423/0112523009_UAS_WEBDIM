import { Router } from "express";

import {
  createProdi,
  deleteProdi,
  getAllProdi,
  updateProdi,
} from "../controllers/prodiController";


import verifyToken from "../middlewares/authMiddleware";
import authorizeRole from "../middlewares/roleMiddleware";

const router = Router();

router.get(
  "/",
  verifyToken,
  authorizeRole(
    "admin",
    "operator",
    "viewer"
  ),
  getAllProdi
);

router.post(
  "/",
  verifyToken,
  authorizeRole(
    "admin",
    "operator"
  ),
  createProdi
);

router.put(
  "/:id",
  verifyToken,
  authorizeRole(
    "admin",
    "operator"
  ),
  updateProdi
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRole(
    "admin"
  ),
  deleteProdi
);

export default router;