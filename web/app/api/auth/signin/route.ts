import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  const body = await req.json();
  const { email, password } = body as {
    email: string;
    password: string;
  };

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    return Response.json({ error: "Invalid password" }, { status: 401 });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return Response.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  const token = jwt.sign({ userId: user.id }, secret);

  return Response.json({ token });
}
