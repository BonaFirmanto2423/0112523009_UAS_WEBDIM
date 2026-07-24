import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

const uploadPath = path.join(
  __dirname,
  "../../uploads/mahasiswa"
);

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (
    req: Request,
    file,
    cb
  ) => {
    cb(null, uploadPath);
  },

  filename: (
    req: Request,
    file,
    cb
  ) => {
    const ext = path.extname(file.originalname);

    const filename =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      ext;

    cb(null, filename);
  },
});

const fileFilter: multer.Options["fileFilter"] = (
  req,
  file,
  cb
) => {
  const allowed = [
    "image/png",
    "image/jpg",
    "image/jpeg",
    "image/webp",
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Format file harus PNG, JPG, JPEG atau WEBP."
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

export default upload;