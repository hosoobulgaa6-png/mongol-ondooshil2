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
    const module = await db.collection("modules").findOne({ id });

    if (!module) {
      return Response.json({ error: "Module not found" }, { status: 404 });
    }

    return Response.json(module);
  } catch (error) {
    const data = loadStaticData();
    const module = data.modules.find((item) => item.id === id);

    if (!module) {
      return Response.json({ error: "Module not found" }, { status: 404 });
    }

    return Response.json(module);
  }
}
