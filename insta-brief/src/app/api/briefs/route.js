import { NextResponse } from "next/server";
import { deleteBrief, readBriefs, updateBriefNotes } from "@/lib/storage";

export async function GET() {
  try {
    const briefs = await readBriefs();
    return NextResponse.json({ briefs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load briefs." },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing brief id." }, { status: 400 });
    }
    const briefs = await deleteBrief(id);
    return NextResponse.json({ briefs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete brief." },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    const { id, notes } = body || {};
    if (!id || typeof notes !== "string") {
      return NextResponse.json({ error: "Missing id or notes." }, { status: 400 });
    }
    const updated = await updateBriefNotes(id, notes);
    if (!updated) {
      return NextResponse.json({ error: "Brief not found." }, { status: 404 });
    }
    return NextResponse.json({ brief: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update notes." },
      { status: 500 }
    );
  }
}
