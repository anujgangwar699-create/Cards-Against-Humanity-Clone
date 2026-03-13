import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import { createServer } from "http";
import { Server } from "socket.io";

const db = new Database("cms.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS content (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    price TEXT,
    image_url TEXT,
    category TEXT,
    inventory_quantity INTEGER DEFAULT 100
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    items TEXT,
    total REAL,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    name TEXT,
    creator_id TEXT,
    max_players INTEGER,
    card_sets TEXT,
    status TEXT DEFAULT 'waiting',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial content if empty
const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare("INSERT INTO products (id, name, description, price, image_url, category) VALUES (?, ?, ?, ?, ?, ?)");
  
  // Main Games
  insertProduct.run("main-game", "Cards Against Humanity", "The original game. 600 cards of pure misery.", "$25", "https://picsum.photos/seed/cah-box-1/800/800", "Main Game");
  insertProduct.run("family-edition", "Family Edition", "The version you can play with your kids without them calling CPS.", "$25", "https://picsum.photos/seed/cah-box-2/800/800", "Family");
  
  // Expansions
  insertProduct.run("everything-box", "The Everything Box", "300 cards we forgot to put in the original game.", "$20", "https://picsum.photos/seed/cah-box-3/800/800", "Expansion");
  insertProduct.run("absurd-box", "The Absurd Box", "300 cards that are too weird for the regular game.", "$20", "https://picsum.photos/seed/cah-box-4/800/800", "Expansion");
  insertProduct.run("red-box", "The Red Box", "300 cards that are mostly about butts.", "$20", "https://picsum.photos/seed/cah-box-5/800/800", "Expansion");
  insertProduct.run("blue-box", "The Blue Box", "300 cards that are slightly more offensive than the Red Box.", "$20", "https://picsum.photos/seed/cah-box-6/800/800", "Expansion");
  insertProduct.run("green-box", "The Green Box", "300 cards that are environmentally friendly (not really).", "$20", "https://picsum.photos/seed/cah-box-7/800/800", "Expansion");

  // Packs
  insertProduct.run("nasty-bundle", "The Nasty Bundle", "A collection of our most disgusting packs.", "$20", "https://picsum.photos/seed/cah-box-8/800/800", "Bundle");
  insertProduct.run("nerd-bundle", "The Nerd Bundle", "For people who like dragons and computers.", "$20", "https://picsum.photos/seed/cah-box-9/800/800", "Bundle");
  insertProduct.run("hidden-gems", "Hidden Gems Bundle", "Packs you probably missed because you have bad taste.", "$20", "https://picsum.photos/seed/cah-box-10/800/800", "Bundle");
}

const contentCount = db.prepare("SELECT COUNT(*) as count FROM content").get() as { count: number };
if (contentCount.count === 0) {
  const insertContent = db.prepare("INSERT INTO content (key, value) VALUES (?, ?)");
  insertContent.run("hero_title", "CARDS AGAINST HUMANITY");
  insertContent.run("hero_subtitle", "A party game for horrible people.");
  insertContent.run("footer_text", "© 2026 Cards Against Humanity LLC. We own your soul.");
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/content", (req, res) => {
    const rows = db.prepare("SELECT * FROM content").all() as { key: string, value: string }[];
    const content = rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});
    res.json(content);
  });

  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.get("/api/products/:id", (req, res) => {
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  // Auth Routes (Mocking Medusa Auth)
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name } = req.body;
    try {
      const id = Math.random().toString(36).substr(2, 9);
      db.prepare("INSERT INTO users (id, email, password, name) VALUES (?, ?, ?, ?)").run(id, email, password, name);
      res.json({ id, email, name });
    } catch (e) {
      res.status(400).json({ error: "User already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json({ id: user.id, email: user.email, name: user.name });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Order Routes (Mocking Medusa Orders)
  app.post("/api/orders", (req, res) => {
    const { userId, items, total } = req.body;
    const id = "order_" + Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO orders (id, user_id, items, total, status) VALUES (?, ?, ?, ?, ?)").run(id, userId, JSON.stringify(items), total, "pending");
    res.json({ id, status: "pending", total });
  });

  // Sync Endpoint (Mocking Payload/Medusa Sync)
  app.post("/api/sync", (req, res) => {
    const { source, data } = req.body;
    console.log(`Syncing from ${source}:`, data);
    // In a real app, this would update the other system
    res.json({ success: true });
  });

  // Room API
  app.get("/api/rooms", (req, res) => {
    const rooms = db.prepare("SELECT * FROM rooms ORDER BY created_at DESC").all();
    res.json(rooms);
  });

  app.post("/api/rooms", (req, res) => {
    const { name, creatorId, maxPlayers, cardSets } = req.body;
    const id = "room_" + Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO rooms (id, name, creator_id, max_players, card_sets) VALUES (?, ?, ?, ?, ?)")
      .run(id, name, creatorId, maxPlayers, JSON.stringify(cardSets));
    
    const newRoom = db.prepare("SELECT * FROM rooms WHERE id = ?").get(id);
    io.emit("room:created", newRoom);
    res.json(newRoom);
  });

  // Socket.io Logic
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join:room", (roomId) => {
      socket.join(roomId);
      console.log(`User ${socket.id} joined room ${roomId}`);
      io.to(roomId).emit("user:joined", { userId: socket.id });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // Mock Admin Route
  app.get("/admin", (req, res) => {
    res.send(`
      <html>
        <body style="background: black; color: white; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
          <div style="text-align: center;">
            <h1 style="font-size: 3rem;">PAYLOAD CMS ADMIN</h1>
            <p>This is a mock admin panel for the preview environment.</p>
            <a href="/" style="color: white; font-weight: bold; text-decoration: underline;">Back to Site</a>
          </div>
        </body>
      </html>
    `);
  });

  // Vite middleware for development

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
