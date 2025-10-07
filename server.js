const fs = require("fs");
const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Serve uploaded files publicly
app.use("/uploads", express.static(uploadDir));

// Serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `profile-${timestamp}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png"];
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Invalid file type! Only .jpg and .png allowed."), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024 } });

app.post("/upload", upload.single("profilePic"), (req, res) => {
  try {
    res.json({
      message: "File uploaded successfully!",
      filename: req.file.filename,
      path: `uploads/${req.file.filename}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Error middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) res.status(400).json({ error: err.message });
  else if (err) res.status(400).json({ error: err.message });
  else next();
});

app.listen(3000, () => console.log("Server started at http://localhost:3000"));
