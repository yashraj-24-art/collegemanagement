// App entry point: configures Express, API routes, dashboard, and static frontend.
require("dotenv").config();
const express = require("express");
const path = require("path");
const pool = require("./src/db");
const studentRoutes = require("./src/routes/studentRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // Parse JSON request bodies.
app.use(express.static(path.join(__dirname, "public"))); // Serve HTML/CSS/JS.
app.use("/api/students", studentRoutes); // Student CRUD and course filtering.

// Dashboard API: aggregate counts directly in SQL.
app.get("/api/dashboard", async (req, res, next) => {
  try {
    const [totals] = await pool.query(`
      SELECT COUNT(*) AS totalStudents,
             COUNT(DISTINCT course) AS totalCourses,
             COUNT(DISTINCT department) AS totalDepartments
      FROM students
    `);
    const [courseCounts] = await pool.query(`
      SELECT course, COUNT(*) AS studentCount
      FROM students GROUP BY course ORDER BY studentCount DESC, course ASC
    `);
    res.json({
      totalStudents: Number(totals[0].totalStudents),
      totalCourses: Number(totals[0].totalCourses),
      totalDepartments: Number(totals[0].totalDepartments),
      courseCounts
    });
  } catch (error) { next(error); }
});

app.use("/api", (req, res) => res.status(404).json({ message: "API endpoint not found." }));

// Central error handler: detailed error stays in server logs, not the browser response.
app.use((err, req, res, next) => {
  console.error("Unexpected server error:", err);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
