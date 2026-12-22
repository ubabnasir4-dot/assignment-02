const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const Database = require("better-sqlite3");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const FileType = require("file-type");

const app = express();
const PORT = 3000;
const uploadFolder = path.join(__dirname, "private_uploads");

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

app.use(helmet());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new Database("campusconnect.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  )
`);

const existingStudent = db.prepare(
  "SELECT id FROM students WHERE username = ?"
).get("student1");

if (!existingStudent) {
  db.prepare(
    "INSERT INTO students (username, password) VALUES (?, ?)"
  ).run("student1", "campus123");
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many login attempts. Please try again later."
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// INSECURE DEMO ONLY: user input is joined directly into the SQL query.
app.post("/login-insecure", loginLimiter, (req, res) => {
  const username = String(req.body.username || "");
  const password = String(req.body.password || "");

  const query =
    "SELECT * FROM students WHERE username = '" +
    username +
    "' AND password = '" +
    password +
    "'";

  try {
    const student = db.prepare(query).get();

    if (student) {
      return res.send("Insecure demo: login successful for " + student.username);
    }

    return res.status(401).send("Insecure demo: invalid username or password.");
  } catch (error) {
    return res.status(400).send("Insecure demo query failed.");
  }
});

// SECURE: placeholders keep user input separate from SQL commands.
app.post("/login", loginLimiter, (req, res) => {
  const username = String(req.body.username || "");
  const password = String(req.body.password || "");

  const statement = db.prepare(
    "SELECT id, username FROM students WHERE username = ? AND password = ?"
  );

  const student = statement.get(username, password);

  if (student) {
    return res.send("Secure login successful. Welcome " + student.username);
  }

  return res.status(401).send("Invalid username or password.");
});

// Accept only JPG and PNG files. The file is first kept in memory.
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024
  },
  fileFilter: (req, file, callback) => {
    const allowedMimeTypes = ["image/jpeg", "image/png"];
    const allowedExtensions = [".jpg", ".jpeg", ".png"];
    const extension = path.extname(file.originalname).toLowerCase();

    if (
      allowedMimeTypes.includes(file.mimetype) &&
      allowedExtensions.includes(extension)
    ) {
      return callback(null, true);
    }

    return callback(new Error("Only JPG and PNG images are allowed."));
  }
});

app.post("/upload-profile", (req, res) => {
  upload.single("profilePicture")(req, res, async (error) => {
    if (error) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).send("Upload rejected: file must be 2 MB or smaller.");
      }
      return res.status(400).send("Upload rejected: " + error.message);
    }

    if (!req.file) {
      return res.status(400).send("Please select an image.");
    }

    try {
      // Check the actual file signature, not only its supplied extension/MIME.
      const detectedType = await FileType.fromBuffer(req.file.buffer);

      if (!detectedType || !["image/jpeg", "image/png"].includes(detectedType.mime)) {
        return res.status(400).send("Upload rejected: file content is not a valid JPG or PNG image.");
      }

      const extension = detectedType.mime === "image/png" ? ".png" : ".jpg";
      const safeFileName = crypto.randomUUID() + extension;
      const savePath = path.join(uploadFolder, safeFileName);

      fs.writeFileSync(savePath, req.file.buffer);

      return res.send("Image uploaded successfully. Saved with a safe unique filename.");
    } catch (err) {
      return res.status(500).send("Could not validate or save the image.");
    }
  });
});

app.use((err, req, res, next) => {
  res.status(500).send("Something went wrong.");
});

app.listen(PORT, () => {
  console.log("CampusConnect is running at http://localhost:" + PORT);
  console.log("Demo account: student1 / campus123");
});
