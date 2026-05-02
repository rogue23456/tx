import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STATE_FILE = path.join(process.cwd(), "data", "product-scout-state.json");

async function readState() {
  const raw = await fs.readFile(STATE_FILE, "utf-8");
  return JSON.parse(raw);
}

async function writeState(state: unknown) {
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
}

export async function GET() {
  try {
    const state = await readState();
    return NextResponse.json(state);
  } catch {
    return NextResponse.json({ error: "Failed to read state" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    await writeState(body);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to write state" }, { status: 500 });
  }
}
