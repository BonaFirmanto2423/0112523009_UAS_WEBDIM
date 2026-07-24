import { Router } from "express";

import {
  createUser,
  deleteUser,
  getAllUsers,
  resetPassword,
  updateUser,
} from "../controllers/userController";

import verifyToken from "../middlewares/authMiddleware";
import authorizeRole from "../middlewares/roleMiddleware";

const router = Router();

router.use(
  verifyToken,
  authorizeRole("admin")
);

router.get(
  "/",
  getAllUsers
);

router.post(
  "/",
  createUser
);

router.put(
  "/:id",
  updateUser
);

router.delete(
  "/:id",
  deleteUser
);

router.post(
  "/:id/reset-password",
  resetPassword
);

export default router;