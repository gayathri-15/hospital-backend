const mysql = require("mysql2");

const connection = mysql.createConnection({
  host: "db4free.net",
  user: "gayathri2025",       // your new username
  password: "Test@12345",     // the password you set
  database: "hospitaldb789",  // your new database name
  port: 3306
});

connection.connect(err => {
  if (err) {
    console.error("DB connection failed: " + err.stack);
    return;
  }
  console.log("✅ Connected to db4free database!");
});

module.exports = connection;
