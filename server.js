const express = require("express");
const cors = require("cors");
const ExcelJS = require("exceljs");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// Setup storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

let users = []; // in-memory storage

// Add user with files
app.post("/api/users/add", upload.fields([
  { name: "photoFront", maxCount: 1 },
  { name: "photoBack", maxCount: 1 }
]), (req, res) => {
  const { patientname, address, phoneno } = req.body;
  if (!patientname || !address || !phoneno) {
    return res.status(400).json({ error: "Please fill all required fields" });
  }

  const newUser = {
    id,
    patientname,
    address,
    phoneno,
    photoFront: req.files.photoFront ? req.files.photoFront[0].filename : null,
    photoBack: req.files.photoBack ? req.files.photoBack[0].filename : null,
  };

  users.push(newUser);
  res.json(newUser);
});

// List users
app.get("/api/users/list", (req, res) => {
  res.json(users);
});

// Export to Excel with images
app.get("/api/users/export", async (req, res) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Users");

    // Set columns
    worksheet.columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Patient Name", key: "patientname", width: 25 },
      { header: "Address", key: "address", width: 30 },
      { header: "Phone Number", key: "phoneno", width: 20 },
      { header: "Photo Front", key: "photoFront", width: 20 },
      { header: "Photo Back", key: "photoBack", width: 20 },
    ];

    let rowIndex = 2; // Start from row 2 because row 1 is header
    let counter = 1;
    for (const user of users) {
      // Add row without images first
      worksheet.addRow({
        id: counter,
        patientname: user.patientname,
        address: user.address,
        phoneno: user.phoneno,
        photoFront: "",
        photoBack: "",
      });
      connter++;
      // Embed Front Photo
      if (user.photoFront) {
        const frontPath = path.join(__dirname, "uploads", user.photoFront);
        if (fs.existsSync(frontPath)) {
          const imageId = workbook.addImage({
            filename: frontPath,
            extension: path.extname(user.photoFront).substring(1), // e.g., 'jpg'
          });
          worksheet.addImage(imageId, {
            tl: { col: 4, row: rowIndex - 1 }, // column E (0-based index 4), row index-1
            ext: { width: 80, height: 80 },
          });
        }
      }

      // Embed Back Photo
      if (user.photoBack) {
        const backPath = path.join(__dirname, "uploads", user.photoBack);
        if (fs.existsSync(backPath)) {
          const imageId = workbook.addImage({
            filename: backPath,
            extension: path.extname(user.photoBack).substring(1),
          });
          worksheet.addImage(imageId, {
            tl: { col: 5, row: rowIndex - 1 }, // column F
            ext: { width: 80, height: 80 },
          });
        }
      }

      rowIndex++;
    }

    const filePath = path.join(__dirname, "users.xlsx");
    await workbook.xlsx.writeFile(filePath);

    res.download(filePath, "users.xlsx");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating Excel file with images");
  }
});


// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.listen(5000, () => console.log("✅ Backend running on http://localhost:5000"));
