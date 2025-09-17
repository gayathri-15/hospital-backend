const express = require("express");
const router = express.Router();
const multer = require("multer");
const userController = require("../controllers/user.controller");

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

router.post("/add", upload.fields([
  { name: "photoFront", maxCount: 1 },
  { name: "photoBack", maxCount: 1 }
]), userController.addUser);

router.get("/list", userController.listUsers);
router.get("/export", userController.exportUsers);

module.exports = router;
