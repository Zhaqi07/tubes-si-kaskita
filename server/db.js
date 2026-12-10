require("dotenv").config();
const mysql = require("mysql2/promise");

const cleanEnv = (val) =>
  val ? val.trim().replace(/^['"]|['"]$/g, "") : undefined;

const dbConfig = {
  host: cleanEnv(process.env.DB_HOST) || "localhost",
  port: Number(cleanEnv(process.env.DB_PORT)) || 3306,
  user:
    cleanEnv(process.env.DB_USER) ||
    cleanEnv(process.env.DB_USERNAME) ||
    "root",
  password: cleanEnv(process.env.DB_PASSWORD) || "",
  database:
    cleanEnv(process.env.DB_NAME) ||
    cleanEnv(process.env.DB_DATABASE) ||
    "db_kaskita",
  ssl:
    cleanEnv(process.env.DB_SSL) === "true"
      ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
      : undefined,
  waitForConnections: true,
  connectionLimit: 10,
};

console.log("[DB CONFIG]", {
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  hasPrefix: dbConfig.user.includes("."),
  database: dbConfig.database,
  ssl: Boolean(dbConfig.ssl),
});

const pool = mysql.createPool(dbConfig);

module.exports = pool;
