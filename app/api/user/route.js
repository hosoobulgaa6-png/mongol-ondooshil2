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

    const user = await db.collection("user").findOne({});

    return Response.json(user);

  } catch (error) {
    const data = loadStaticData();
    return Response.json(data.user);
  }
}
