import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("sdg.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS contributions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    goal TEXT NOT NULL,
    country TEXT NOT NULL,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sdg_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    country TEXT NOT NULL,
    year INTEGER NOT NULL,
    goal_id INTEGER NOT NULL,
    indicator TEXT NOT NULL,
    value REAL NOT NULL
  );
`);

// Seed some initial data if empty
const rowCount = db.prepare("SELECT COUNT(*) as count FROM sdg_data").get() as { count: number };
if (rowCount.count === 0) {
  const insert = db.prepare("INSERT INTO sdg_data (country, year, goal_id, indicator, value) VALUES (?, ?, ?, ?, ?)");
  const countries = ["India", "USA", "Germany", "Brazil", "Kenya", "Vietnam"];
  const years = [2018, 2019, 2020, 2021, 2022, 2023];
  
  countries.forEach(country => {
    for (let goalId = 1; goalId <= 17; goalId++) {
      years.forEach(year => {
        // Generate some semi-random but trending data
        const baseValue = 40 + (goalId * 2);
        const trend = (year - 2018) * 2.5;
        const noise = Math.random() * 5;
        const val = Math.min(100, baseValue + trend + noise);
        insert.run(country, year, goalId, `Indicator for Goal ${goalId}`, parseFloat(val.toFixed(1)));
      });
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/goals", (req, res) => {
    // This would typically come from a static list or DB
    res.json([
      { id: 1, name: "No Poverty", color: "#E5243B" },
      { id: 2, name: "Zero Hunger", color: "#DDA63A" },
      { id: 3, name: "Good Health and Well-being", color: "#4C9F38" },
      { id: 4, name: "Quality Education", color: "#C5192D" },
      { id: 5, name: "Gender Equality", color: "#FF3A21" },
      { id: 6, name: "Clean Water and Sanitation", color: "#26BDE2" },
      { id: 7, name: "Affordable and Clean Energy", color: "#FCC30B" },
      { id: 8, name: "Decent Work and Economic Growth", color: "#A21942" },
      { id: 9, name: "Industry, Innovation and Infrastructure", color: "#FD6925" },
      { id: 10, name: "Reduced Inequalities", color: "#DD1367" },
      { id: 11, name: "Sustainable Cities and Communities", color: "#FD9D24" },
      { id: 12, name: "Responsible Consumption and Production", color: "#BF8B2E" },
      { id: 13, name: "Climate Action", color: "#3F7E44" },
      { id: 14, name: "Life Below Water", color: "#0A97D9" },
      { id: 15, name: "Life on Land", color: "#56C02B" },
      { id: 16, name: "Peace, Justice and Strong Institutions", color: "#00689D" },
      { id: 17, name: "Partnerships for the Goals", color: "#19486A" }
    ]);
  });

  app.get("/api/sdg-data", (req, res) => {
    const data = db.prepare("SELECT * FROM sdg_data").all();
    res.json(data);
  });

  app.get("/api/analytics", (req, res) => {
    const { country, goalId, startYear, endYear } = req.query;
    let query = "SELECT * FROM sdg_data WHERE 1=1";
    const params: any[] = [];

    if (country) {
      query += " AND country = ?";
      params.push(country);
    }
    if (goalId) {
      query += " AND goal_id = ?";
      params.push(goalId);
    }
    if (startYear) {
      query += " AND year >= ?";
      params.push(startYear);
    }
    if (endYear) {
      query += " AND year <= ?";
      params.push(endYear);
    }

    const data = db.prepare(query).all(...params);
    res.json(data);
  });

  app.post("/api/submit-feedback", (req, res) => {
    const { name, email, goal, country, comment } = req.body;
    if (!name || !email || !goal || !country || !comment) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const stmt = db.prepare("INSERT INTO contributions (name, email, goal, country, comment) VALUES (?, ?, ?, ?, ?)");
    stmt.run(name, email, goal, country, comment);
    res.json({ success: true });
  });

  app.get("/api/contributions", (req, res) => {
    const data = db.prepare("SELECT * FROM contributions ORDER BY created_at DESC LIMIT 20").all();
    res.json(data);
  });

  app.get("/api/stats", (req, res) => {
    const totalIndicators = db.prepare("SELECT COUNT(DISTINCT indicator) as count FROM sdg_data").get() as any;
    const totalCountries = db.prepare("SELECT COUNT(DISTINCT country) as count FROM sdg_data").get() as any;
    const totalContributions = db.prepare("SELECT COUNT(*) as count FROM contributions").get() as any;
    const avgProgress = db.prepare("SELECT AVG(value) as avg FROM sdg_data").get() as any;

    res.json({
      indicators: totalIndicators.count,
      countries: totalCountries.count,
      contributions: totalContributions.count,
      globalProgress: parseFloat(avgProgress.avg.toFixed(1))
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
