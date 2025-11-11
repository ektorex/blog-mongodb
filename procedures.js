// Importa la conexión de MongoDB
import { MongoClient, ObjectId } from "mongodb";

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);
const dbName = "blog";

export async function conectarDB() {
  if (!client.topology?.isConnected()) {
    await client.connect();
  }
  return client.db(dbName);
}

/**
 * Procedimiento: crear_usuario
 */
export async function crear_usuario(p_name, p_email) {
  const db = await conectarDB();
  const result = await db.collection("users").insertOne({
    name: p_name,
    email: p_email,
  });
  console.log("Usuario creado:", result.insertedId);
  return result.insertedId;
}

/**
 * Procedimiento: crear_articulo
 */
export async function crear_articulo(p_user_id, p_title, p_text) {
  const db = await conectarDB();
  const result = await db.collection("articles").insertOne({
    user_id: new ObjectId(p_user_id),
    title: p_title,
    text: p_text,
    pub_date: new Date(),
  });
  console.log("Artículo creado:", result.insertedId);
  return result.insertedId;
}

/**
 * Procedimiento: crear_comentario
 */
export async function crear_comentario(p_article_id, p_user_id, p_name, p_url) {
  const db = await conectarDB();
  const result = await db.collection("articles").updateOne(
    { _id: new ObjectId(p_article_id) },
    {
      $push: {
        comments: {
          _id: new ObjectId(),
          user_id: new ObjectId(p_user_id),
          name: p_name,
          url: p_url,
          fecha_comentario: new Date(),
        },
      },
    }
  );
  console.log("Comentario agregado:", result.modifiedCount);
  return result.modifiedCount;
}

/**
 * Procedimiento: asignar_tag_articulo
 */
export async function asignar_tag_articulo(p_article_id, p_tag_id) {
  const db = await conectarDB();
  const tag = await db.collection("tags").findOne({ _id: new ObjectId(p_tag_id) });

  if (!tag) throw new Error("Tag no encontrado");

  const result = await db.collection("articles").updateOne(
    { _id: new ObjectId(p_article_id) },
    { $push: { tags: tag } }
  );
  console.log("Tag asignado:", result.modifiedCount);
  return result.modifiedCount;
}

/**
 * Procedimiento: asignar_categoria_articulo
 */
export async function asignar_categoria_articulo(p_article_id, p_category_id) {
  const db = await conectarDB();
  const category = await db.collection("categories").findOne({
    _id: new ObjectId(p_category_id),
  });

  if (!category) throw new Error("Categoría no encontrada");

  const result = await db.collection("articles").updateOne(
    { _id: new ObjectId(p_article_id) },
    { $push: { categories: category } }
  );
  console.log("Categoría asignada:", result.modifiedCount);
  return result.modifiedCount;
}

/**
 * Función: listar_articulos_usuario
 */
export async function listar_articulos_usuario(p_user_id) {
  const db = await conectarDB();
  const articulos = await db
    .collection("articles")
    .find({ user_id: new ObjectId(p_user_id) })
    .sort({ pub_date: -1 })
    .toArray();
  return articulos;
}

/**
 * Función: listar_comentarios_articulo
 */
export async function listar_comentarios_articulo(p_article_id) {
  const db = await conectarDB();
  const articulo = await db.collection("articles").findOne({
    _id: new ObjectId(p_article_id),
  });
  return articulo?.comments || [];
}

