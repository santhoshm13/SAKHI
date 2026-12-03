import { NextResponse } from "next/server";
import { getDbStatus } from "@/lib/db";

export async function GET() {
  const status = await getDbStatus();
  // Raw driver errors can name the host or DB user: only show them in development
  if (process.env.NODE_ENV === 'production' && status.error) status.error = 'Database unavailable';
  return NextResponse.json(status);
}
