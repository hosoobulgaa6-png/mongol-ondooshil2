import { connectDB } from "../../../lib/mongodb";
import { readFileSync } from "fs";
import { join } from "path";

function loadStaticData() {
  const dataPath = join(process.cwd(), "data", "data.json");
  return JSON.parse(readFileSync(dataPath, "utf8"));
}

export async function GET() {
  try {
    const db = await connectDB();

    const [modules, lessons] = await Promise.all([
      db.collection("modules").find({}).toArray(),
      db.collection("lessons").find({}).toArray(),
    ]);

    const lessonsByModule = lessons.reduce((acc, lesson) => {
      const key = lesson.moduleId || lesson.module;
      if (!key) return acc;
      if (!acc[key]) acc[key] = [];
      acc[key].push(lesson);
      return acc;
    }, {});

    const modulesWithLessons = modules.map((module) => ({
      ...module,
      lessons: lessonsByModule[module.id] || module.lessons || [],
    }));

    return Response.json(modulesWithLessons);
  } catch (error) {
    const data = loadStaticData();
    return Response.json(data.modules);
  }
}
