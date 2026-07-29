import mysql from "mysql2/promise";

export const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "task_management",
  waitForConnections: true,
  connectionLimit: 10,
});

(async () => {
  try {
    const connection = await db.getConnection();
    console.log(" MySQL Connected Successfully");
    connection.release();
  } catch (error) {
    console.error(" Database Error:", error.message);
  }
})();