// Example: user.controller.js
const users = []; // in-memory storage

exports.addUser = (req, res) => {
  const { patientname, address, phoneno } = req.body;
  const photoFront = req.files?.photoFront?.[0]?.filename || null;
  const photoBack = req.files?.photoBack?.[0]?.filename || null;

  if (!patientname || !address || !phoneno) {
    return res.status(400).json({ error: "Please fill all required fields" });
  }

  const newUser = {
    id: Date.now(),
    patientname,
    address,
    phoneno,
    photoFront,
    photoBack
  };

  users.push(newUser);
  res.json(newUser);
};

exports.listUsers = (req, res) => {
  res.json(users);
};

exports.exportUsers = async (req, res) => {
  const ExcelJS = require("exceljs");
  const path = require("path");

  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Users");

    worksheet.columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Patient Name", key: "patientname", width: 25 },
      { header: "Address", key: "address", width: 30 },
      { header: "Phone Number", key: "phoneno", width: 20 },
      { header: "Photo Front", key: "photoFront", width: 40 },
      { header: "Photo Back", key: "photoBack", width: 40 },
    ];

    users.forEach(user => worksheet.addRow(user));

    const filePath = path.join(__dirname, "users.xlsx");
    await workbook.xlsx.writeFile(filePath);

    res.download(filePath, "users.xlsx");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating Excel file");
  }
};
