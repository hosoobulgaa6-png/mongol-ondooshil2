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
    const lessons = await db.collection("lessons").find({}).toArray();

    return Response.json(lessons);
  } catch (error) {
    const data = loadStaticData();
    return Response.json(data.modules.flatMap((m) => m.lessons || []));
  }
}
