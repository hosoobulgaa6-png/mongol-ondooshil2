import { connectDB } from "../../../../lib/mongodb";
import { readFileSync } from "fs";
import { join } from "path";

function loadStaticData() {
  const dataPath = join(process.cwd(), "data", "data.json");
  return JSON.parse(readFileSync(dataPath, "utf8"));
}

export async function GET(request, context) {
  const { id } = context.params;

  try {
    const db = await connectDB();
    const lesson = await db.collection("lessons").findOne({ id });

    if (!lesson) {
      return Response.json({ error: "Lesson not found" }, { status: 404 });
    }

    return Response.json(lesson);
  } catch (error) {
    const data = loadStaticData();
    const lesson = data.modules
      .flatMap((module) => module.lessons || [])
      .find((item) => item.id === id);

    if (!lesson) {
      return Response.json({ error: "Lesson not found" }, { status: 404 });
    }

    return Response.json(lesson);
  }
}
