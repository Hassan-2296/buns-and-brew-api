const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Read JSON request bodies
app.use(express.json());

// In-memory "database". Data resets every time the server restarts.
let items = [
  { id: 1, name: "Espresso", category: "drinks", price: 120, available: true },
  { id: 2, name: "Cappuccino", category: "drinks", price: 160, available: true },
  { id: 3, name: "Bun maska", category: "bakes", price: 50, available: true },
];
let nextId = 4;

// Turns the :id from the URL into a positive whole number, or null if invalid
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Returns an error message if the body is invalid, or null if it is valid
function validateItem(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }
  if (typeof body.name !== "string" || body.name.trim() === "") {
    return "name must be a non-empty string";
  }
  if (typeof body.category !== "string" || body.category.trim() === "") {
    return "category must be a non-empty string";
  }
  if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
    return "price must be a number of 0 or more";
  }
  if (body.available !== undefined && typeof body.available !== "boolean") {
    return "available must be true or false";
  }
  return null;
}

// GET /api/items: list all items
app.get("/api/items", (req, res) => {
  res.json(items);
});

// GET /api/items/:id: get one item
app.get("/api/items/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive whole number" });
  }

  const item = items.find((i) => i.id === id);
  if (!item) {
    return res.status(404).json({ error: `Item ${id} not found` });
  }

  res.json(item);
});

// POST /api/items: create an item
app.post("/api/items", (req, res) => {
  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const item = {
    id: nextId++,
    name: req.body.name.trim(),
    category: req.body.category.trim(),
    price: req.body.price,
    available: req.body.available ?? true,
  };

  items.push(item);
  res.status(201).location(`/api/items/${item.id}`).json(item);
});

// PUT /api/items/:id: replace an existing item
app.put("/api/items/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive whole number" });
  }

  const index = items.findIndex((i) => i.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Item ${id} not found` });
  }

  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  items[index] = {
    id,
    name: req.body.name.trim(),
    category: req.body.category.trim(),
    price: req.body.price,
    available: req.body.available ?? true,
  };

  res.json(items[index]);
});

// DELETE /api/items/:id: remove an item
app.delete("/api/items/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive whole number" });
  }

  const index = items.findIndex((i) => i.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Item ${id} not found` });
  }

  items.splice(index, 1);
  res.status(204).end();
});

// Any route that does not exist
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Errors, such as malformed JSON
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

// Start the server only when run directly (lets tests import the app without starting it)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Menu API running at http://localhost:${PORT}`);
  });
}

module.exports = app;
