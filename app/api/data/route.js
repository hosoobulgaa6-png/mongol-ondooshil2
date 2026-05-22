import { connectDB } from "../../../lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();

    const user = await db.collection("user").findOne({});
    const modules = await db.collection("modules").find({}).toArray();

    return Response.json({
      user,
      modules
    });
  } catch (error) {
    return Response.json({
      error: error.message
    });
  }
}