import {
  clearAdminSession,
  isAdminAuthenticated,
  setAdminSession,
} from "@/lib/admin-auth";

export async function GET() {
  return Response.json({ authenticated: await isAdminAuthenticated() });
}

export async function POST(request: Request) {
  const credentials = await request.json();

  if (
    credentials?.username === process.env.ADMIN_USERNAME &&
    credentials?.password === process.env.ADMIN_PASSWORD
  ) {
    await setAdminSession(request);
    return Response.json({ authenticated: true });
  }

  return Response.json(
    { authenticated: false, error: "Invalid username or password." },
    { status: 401 }
  );
}

export async function DELETE() {
  await clearAdminSession();
  return Response.json({ authenticated: false });
}
