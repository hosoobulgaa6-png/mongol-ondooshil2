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
    const modules = await db.collection("modules").find({}).toArray();

    const quizzes = modules.flatMap((module) =>
      (module.quiz || []).map((question, index) => ({
        id: `${module.id}_${index + 1}`,
        ...question,
        moduleId: module.id,
        moduleTitle: module.title,
        moduleIcon: module.icon,
      }))
    );

    return Response.json(quizzes);
  } catch (error) {
    const data = loadStaticData();
    return Response.json(
      data.modules.flatMap((module) =>
        (module.quiz || []).map((question, index) => ({
          id: `${module.id}_${index + 1}`,
          ...question,
          moduleId: module.id,
          moduleTitle: module.title,
          moduleIcon: module.icon,
        }))
      )
    );
  }
}
