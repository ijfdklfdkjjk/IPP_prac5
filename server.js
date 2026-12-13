const express = require("express");
const bodyParser = require("body-parser");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");
const fs = require("fs");

const COLLECTIONS_COLLECTION = "collections";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/portal_market";
const PORT = process.env.PORT || 8080;

const app = express();
app.use(bodyParser.json());

// Разрешаем CORS для удобного локального тестирования и разработки
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Подключение статических файлов собранного Angular-приложения
const distCandidates = [
  path.join(__dirname, "dist", "portal-market-app", "browser"),
  path.join(__dirname, "dist", "browser"),
  path.join(__dirname, "dist")
];
const distDir =
  distCandidates.find((dir) => fs.existsSync(path.join(dir, "index.html"))) || distCandidates[0];
app.use(express.static(distDir));

// Переменная базы данных для повторного использования пула соединений
let db;

// Общий обработчик ошибок
function handleError(res, reason, message, code) {
  console.error("Ошибка: " + reason);
  res.status(code || 500).json({ error: message });
}

// ==========================================
// API МАРШРУТЫ ДЛЯ PORTAL MARKET COLLECTIONS
// ==========================================

/* "/v1/collections"
 * GET: получить список всех коллекций
 * POST: создать новую коллекцию
 * DELETE: удалить все коллекции
 */
app.get("/v1/collections", async (req, res) => {
  try {
    const docs = await db.collection(COLLECTIONS_COLLECTION).find({}).toArray();
    res.status(200).json(docs);
  } catch (err) {
    handleError(res, err.message, "Не удалось получить список коллекций.");
  }
});

app.post("/v1/collections", async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return handleError(res, "Некорректные данные", "Необходимо указать название коллекции (name).", 400);
    }

    const name = String(body.name).trim();
    const newCollection = {
      name,
      short_name: body.short_name
        ? String(body.short_name).trim().toLowerCase()
        : name.toLowerCase().replace(/[^a-z0-9а-яё]/gi, ""),
      floor_price: Number(body.floor_price) || 0,
      day_volume: Number(body.day_volume) || 0,
      supply: Number(body.supply) || 0,
      is_premarket: Boolean(body.is_premarket),
      is_new: Boolean(body.is_new),
      photo_url: body.photo_url ? String(body.photo_url).trim() : "",
      createDate: new Date()
    };

    const result = await db.collection(COLLECTIONS_COLLECTION).insertOne(newCollection);
    res.status(201).json({ _id: result.insertedId, ...newCollection });
  } catch (err) {
    handleError(res, err.message, "Не удалось создать новую коллекцию.");
  }
});

app.delete("/v1/collections", async (req, res) => {
  try {
    const result = await db.collection(COLLECTIONS_COLLECTION).deleteMany({});
    res.status(200).json({ deletedCount: result.deletedCount });
  } catch (err) {
    handleError(res, err.message, "Не удалось удалить коллекции.");
  }
});

/* "/v1/collections/:id"
 * GET: найти коллекцию по id
 * PUT: обновить коллекцию по id
 * DELETE: удалить коллекцию по id
 */
app.get("/v1/collections/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return handleError(res, "Некорректный ID", "Неверный формат идентификатора.", 400);
    }
    const doc = await db
      .collection(COLLECTIONS_COLLECTION)
      .findOne({ _id: new ObjectId(req.params.id) });
    if (!doc) {
      return handleError(res, "Не найдено", "Коллекция с указанным ID не найдена.", 404);
    }
    res.status(200).json(doc);
  } catch (err) {
    handleError(res, err.message, "Не удалось получить коллекцию.");
  }
});

app.put("/v1/collections/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return handleError(res, "Некорректный ID", "Неверный формат идентификатора.", 400);
    }
    const body = req.body || {};
    const updateDoc = {
      name: body.name !== undefined ? String(body.name).trim() : "",
      short_name: body.short_name !== undefined ? String(body.short_name).trim().toLowerCase() : "",
      floor_price: Number(body.floor_price) || 0,
      day_volume: Number(body.day_volume) || 0,
      supply: Number(body.supply) || 0,
      is_premarket: Boolean(body.is_premarket),
      is_new: Boolean(body.is_new),
      photo_url: body.photo_url ? String(body.photo_url).trim() : ""
    };

    const updated = await db
      .collection(COLLECTIONS_COLLECTION)
      .findOneAndUpdate(
        { _id: new ObjectId(req.params.id) },
        { $set: updateDoc },
        { returnDocument: "after" }
      );

    if (!updated) {
      return handleError(res, "Не найдено", "Коллекция для обновления не найдена.", 404);
    }
    res.status(200).json(updated);
  } catch (err) {
    handleError(res, err.message, "Не удалось обновить коллекцию.");
  }
});

app.delete("/v1/collections/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return handleError(res, "Некорректный ID", "Неверный формат идентификатора.", 400);
    }
    const result = await db
      .collection(COLLECTIONS_COLLECTION)
      .deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return handleError(res, "Не найдено", "Коллекция для удаления не найдена.", 404);
    }
    res.status(200).json({ _id: req.params.id });
  } catch (err) {
    handleError(res, err.message, "Не удалось удалить коллекцию.");
  }
});

// Отдаём index.html для клиентской маршрутизации Angular (если сборка уже выполнена)
app.use((req, res, next) => {
  const indexFile = path.join(distDir, "index.html");
  if (req.method === "GET" && !req.path.startsWith("/v1/") && fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  next();
});

// Подключение к базе данных и запуск сервера
async function startServer() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db();
    console.log("База данных подключена");

    const server = app.listen(PORT, () => {
      const port = server.address().port;
      console.log("Приложение запущено на порту", port);
    });
  } catch (err) {
    console.error("Ошибка подключения к MongoDB:", err);
    process.exit(1);
  }
}

startServer();
