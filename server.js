const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Debug middleware (optional but useful)
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});

// PostgreSQL connection
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "todo_db",
  password: "admin123", // 
  port: 5432,
});

// 🟢 GET ALL TASKS
app.get("/tasks", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks ORDER BY id DESC"
    );
    res.json(result.rows); // MUST always be an array
  } catch (err) {
    console.error("Error fetching tasks:", err);
    res.status(500).json({ error: err.message });
  }
});

// 🟢 CREATE TASK
app.post("/tasks", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Task text is required" });
    }

    const result = await pool.query(
      "INSERT INTO tasks (text, completed) VALUES ($1, false) RETURNING *",
      [text]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error creating task:", err);
    res.status(500).json({ error: err.message });
  }
});

// 🟢 UPDATE TASK TEXT
app.put("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Task text is required" });
    }

    const result = await pool.query(
      "UPDATE tasks SET text = $1 WHERE id = $2 RETURNING *",
      [text, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating task:", err);
    res.status(500).json({ error: err.message });
  }
});

// 🟢 TOGGLE COMPLETE
app.put("/tasks/:id/complete", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "UPDATE tasks SET completed = NOT completed WHERE id = $1 RETURNING *",
      [id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error toggling task:", err);
    res.status(500).json({ error: err.message });
  }
});

// 🟢 DELETE TASK
app.delete("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM tasks WHERE id = $1", [id]);

    res.json({ deletedId: id });
  } catch (err) {
    console.error("Error deleting task:", err);
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});