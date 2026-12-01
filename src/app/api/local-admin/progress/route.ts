import { canUseAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { listProgress } from "@/lib/progress-server";

// Igual que el editor: solo en localhost durante el desarrollo.
export async function GET(request: NextRequest) {
  if (!(await canUseAdmin(request))) {
    return NextResponse.json({ error: "Acceso de administrador requerido" }, { status: 403 });
  }
  try {
    return NextResponse.json(await listProgress(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json([], { headers: { "Cache-Control": "no-store" } });
  }
}
