import express, {
  Application,
  Request,
  Response,
} from "express";

import cors from "cors";

import authRoutes from "./routes/authRoutes";
import prodiRoutes from "./routes/prodiRoutes";
import userRoutes from "./routes/userRoutes";
import path from "path";
import mahasiswaRoutes from "./routes/mahasiswaRoutes";

const app: Application = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3001",
  })
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "../uploads")
  )
);

app.get(
  "/",
  (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: "API Sistem Akademik berjalan",
    });
  }
);


app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/prodi",
  prodiRoutes
);
app.use(
  "/api/users",
  userRoutes
);
app.use("/api/mahasiswa", mahasiswaRoutes);


export default app;