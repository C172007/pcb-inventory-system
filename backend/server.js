const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  password: 'postgres123',
  host: 'localhost',
  port: 5432,
  database: 'inventory_db',
});

pool.connect()
  .then(() => console.log('Database Connected Successfully ✅'))
  .catch(err => console.error('Database Connection Failed ❌', err));

app.get("/", (req, res) => {
  res.send("Inventory API Running");
});

app.get("/components", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM components ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/components", async (req, res) => {
  try {
    const { name, stock, minimum_stock } = req.body;
    const result = await pool.query(
      "INSERT INTO components (name, stock, minimum_stock) VALUES ($1,$2,$3) RETURNING *",
      [name, stock, minimum_stock]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/components/low", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM components WHERE stock <= minimum_stock"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/pcb", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM pcb ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/pcb", async (req, res) => {
  try {
    const { name } = req.body;
    const result = await pool.query(
      "INSERT INTO pcb (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/pcb/bom", async (req, res) => {
  try {
    const { pcb_id, component_id, quantity_required } = req.body;
    const result = await pool.query(
      `INSERT INTO pcb_components (pcb_id, component_id, quantity_required) VALUES ($1,$2,$3) RETURNING *`,
      [pcb_id, component_id, quantity_required]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/produce", async (req, res) => {
  try {
    const { pcb_id, quantity } = req.body;
    const bom = await pool.query("SELECT * FROM pcb_components WHERE pcb_id=$1", [pcb_id]);

    if (bom.rows.length === 0) return res.json({ error: "No BOM found" });

    for (let item of bom.rows) {
      const comp = await pool.query("SELECT stock FROM components WHERE id=$1", [item.component_id]);
      const required = item.quantity_required * quantity;
      if (comp.rows[0].stock < required) {
        return res.json({ error: `Insufficient stock for component ID ${item.component_id}` });
      }
    }

    for (let item of bom.rows) {
      const required = item.quantity_required * quantity;
      await pool.query("UPDATE components SET stock = stock - $1 WHERE id=$2", [required, item.component_id]);
    }

    await pool.query("INSERT INTO production_log (pcb_id, quantity) VALUES ($1,$2)", [pcb_id, quantity]);
    res.json({ message: "Production successful" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/simulate", async (req, res) => {
  try {
    const { pcb_id, quantity } = req.body;
    const bom = await pool.query("SELECT * FROM pcb_components WHERE pcb_id=$1", [pcb_id]);
    let result = [];

    for (let item of bom.rows) {
      const comp = await pool.query("SELECT name, stock FROM components WHERE id=$1", [item.component_id]);
      const remaining = comp.rows[0].stock - item.quantity_required * quantity;
      result.push({
        component: comp.rows[0].name,
        remaining_stock: remaining,
        status: remaining < 0 ? "SHORTAGE" : "OK",
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/production-log", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pcb.name, p.quantity, p.produced_at FROM production_log p JOIN pcb ON pcb.id = p.pcb_id ORDER BY produced_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));