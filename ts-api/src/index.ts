import { pool } from "./db";
import express, { Request, Response } from "express";

const app = express();
app.use(express.json());

const COLUMNS =
  "id, name, price::float AS price, in_stock, tags, details, created_at";

app.get("/products", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM products ORDER BY id`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/products/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM products WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/products", async (req: Request, res: Response) => {
  try {
    const { name, price, in_stock, tags, details } = req.body;

    const result = await pool.query(
      `INSERT INTO products (name, price, in_stock, tags, details)
       VALUES ($1, $2, COALESCE($3, true), $4, $5)
       RETURNING ${COLUMNS}`,
      [name, price, in_stock, tags, details ? JSON.stringify(details) : null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});