import { connectDB } from "../../../../lib/mongodb";

export async function GET(request, context) {
  const { moduleId } = context.params;

  try {
    const db = await connectDB();
    const module = await db.collection("modules").findOne({ id: moduleId });

    if (!module) {
      return Response.json({ error: "Module not found" }, { status: 404 });
    }

    return Response.json({
      moduleId: module.id,
      moduleTitle: module.title,
      moduleIcon: module.icon,
      quiz: module.quiz || [],
    });
  } catch (error) {
    return Response.json({
      error: "MongoDB connection failed",
      details: error.message,
    }, { status: 500 });
  }
}
