
import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new MongoClient("mongodb://localhost:27017");
const dbName = "blog";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function getDB() {
  if (!client.topology?.isConnected()) await client.connect();
  return client.db(dbName);
}

// Obtener todos los artículos
app.get("/api/articles", async (req, res) => {
  const db = await getDB();
  const articles = await db.collection("articles").find().sort({ pub_date: -1 }).toArray();
  res.json(articles);
});

// Obtener artículo por ID
app.get("/api/articles/:id", async (req, res) => {
  const db = await getDB();
  const article = await db
    .collection("articles")
    .findOne({ _id: new ObjectId(req.params.id) });
  res.json(article);
});

// Crear artículo
app.post("/api/articles", async (req, res) => {
  const db = await getDB();
  const { title, text, user_id,category } = req.body;
  const result = await db.collection("articles").insertOne({
    title,
    text,
    user_id: new ObjectId(user_id),
    pub_date: new Date(),
    categories: [{name: category}]
  });
  res.json({ insertedId: result.insertedId });
});


// Obtener comentarios de un artículo
app.get("/api/articles/:id/comments", async (req, res) => {
  const db = await getDB();
  const article = await db.collection("articles").findOne({
    _id: new ObjectId(req.params.id),
  });
  res.json(article?.comments || []);
});

// Agregar un comentario
app.post("/api/articles/:id/comments", async (req, res) => {
  const db = await getDB();
  const { user_id, name, url, text } = req.body;
  const result = await db.collection("articles").updateOne(
    { _id: new ObjectId(req.params.id) },
    {
      $push: {
        comments: {
          _id: new ObjectId(),
          user_id: new ObjectId(user_id),
          name,
          url,
          text,
          fecha_comentario: new Date(),
        },
      },
    }
  );
  res.json({ modified: result.modifiedCount });
});


// Obtener todas las categorías

// --- RUTA para devolver categorías (en inglés y en español) ---
app.get("/api/categories", async (req, res) => {
  try {
    const db = await getDB();
    // Opción A: colección separada 'categories'
    const exists = await db.collection("categories").countDocuments() > 0;
    if (exists) {
      const cats = await db.collection("categories").find({}).toArray();
      // devolver sólo el nombre si existe campo name
      return res.json(cats.map(c => c.name || c));
    }
    // Opción B: si no existe colección, obtener distinct desde articles
    const distinct = await db.collection("articles").distinct("category");
    return res.json(distinct);
  } catch (err) {
    console.error("Error /api/categories:", err);
    res.status(500).json({ error: "Error interno" });
  }
});

app.listen(3000, () => console.log("✅ Servidor en http://localhost:3000"));
