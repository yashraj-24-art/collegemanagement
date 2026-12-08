// Express routes for student CRUD and optional course filtering.
const express = require("express");
const router = express.Router();
const pool = require("../db");

const fields = "id, full_name, email, phone, course, department, semester, created_at";

// GET /api/students?course=MCA - list records; course filter is optional.
router.get("/", async (req, res, next) => {
  try {
    const course = String(req.query.course || "").trim();
    if (course) {
      const [rows] = await pool.execute(
        `SELECT ${fields} FROM students WHERE course = ? ORDER BY id DESC`, [course]
      );
      return res.json(rows);
    }
    const [rows] = await pool.query(`SELECT ${fields} FROM students ORDER BY id DESC`);
    res.json(rows);
  } catch (error) { next(error); }
});

// GET /api/students/:id - read one student.
router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, course, department, semester FROM students WHERE id = ?",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Student not found." });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

// Shared validation for create and update operations.
function validateStudent(body) {
  const { full_name, email, phone, course, department, semester } = body;
  const term = Number(semester);
  if (!full_name?.trim() || !email?.trim() || !phone?.trim() ||
      !course?.trim() || !department?.trim() || semester === "" ||
      semester === undefined || !Number.isInteger(term) || term < 1 || term > 12) {
    return "Name, email, phone, course, department, and semester (1–12) are required.";
  }
  const digits = phone.replace(/\D/g, "");
  if (!/^[0-9+()\-\s]+$/.test(phone.trim()) || digits.length < 7 || digits.length > 20) {
    return "Enter a valid phone number.";
  }
  return null;
}

// POST /api/students - insert a student using a parameterized SQL query.
router.post("/", async (req, res, next) => {
  try {
    const validationError = validateStudent(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const { full_name, email, phone, course, department, semester } = req.body;
    const [result] = await pool.execute(
      "INSERT INTO students (full_name,email,phone,course,department,semester) VALUES (?,?,?,?,?,?)",
      [full_name.trim(), email.trim().toLowerCase(), phone.trim(), course.trim(),
       department.trim(), Number(semester)]
    );
    res.status(201).json({ message: "Student created successfully.", id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "This email already exists." });
    next(error);
  }
});

// PUT /api/students/:id - update a student's details.
router.put("/:id", async (req, res, next) => {
  try {
    const validationError = validateStudent(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const { full_name, email, phone, course, department, semester } = req.body;
    const [result] = await pool.execute(
      `UPDATE students SET full_name=?, email=?, phone=?, course=?, department=?, semester=?
       WHERE id=?`,
      [full_name.trim(), email.trim().toLowerCase(), phone.trim(), course.trim(),
       department.trim(), Number(semester), req.params.id]
    );
    if (result.affectedRows === 0) {
      const [existing] = await pool.execute("SELECT id FROM students WHERE id=?", [req.params.id]);
      if (!existing.length) return res.status(404).json({ message: "Student not found." });
    }
    res.json({ message: "Student updated successfully." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Another student uses this email." });
    next(error);
  }
});

// DELETE /api/students/:id - remove a student after frontend confirmation.
router.delete("/:id", async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM students WHERE id=?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Student deleted successfully." });
  } catch (error) { next(error); }
});

module.exports = router;
