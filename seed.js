require("dotenv").config({ path: ".env.local" });

const { MongoClient } = require("mongodb");
const fs = require("fs");

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not defined in .env.local");
}

const client = new MongoClient(uri);

async function seed() {
  try {
    await client.connect();

    const db = client.db("mongol_ondooshil");

    const rawData = fs.readFileSync("./data/data.json", "utf-8");
    const data = JSON.parse(rawData);

    await db.collection("modules").deleteMany({});
    await db.collection("lessons").deleteMany({});
    await db.collection("quizzes").deleteMany({});
    await db.collection("user").deleteMany({});

    await db.collection("modules").insertMany(data.modules);
    await db.collection("user").insertOne(data.user);

    const lessons = data.modules.flatMap((module) =>
      (module.lessons || []).map((lesson) => ({
        ...lesson,
        moduleId: module.id,
        moduleTitle: module.title,
        moduleIcon: module.icon,
        moduleColor: module.color,
      }))
    );

    const quizzes = data.modules.flatMap((module) =>
      module.quiz.map((quiz, index) => ({
        ...quiz,
        id: `${module.id}_quiz_${index + 1}`,
        moduleId: module.id,
        moduleTitle: module.title,
      }))
    );

    if (lessons.length > 0) {
      await db.collection("lessons").insertMany(lessons);
    }

    if (quizzes.length > 0) {
      await db.collection("quizzes").insertMany(quizzes);
    }

    console.log("Modules imported:", data.modules.length);
    console.log("Lessons imported:", lessons.length);
    console.log("Quizzes imported:", quizzes.length);
    console.log("User imported: 1");
    console.log("DONE");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    await client.close();
  }
}

seed();