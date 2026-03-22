import prisma from "@/lib/prisma";

export async function GET() {
  const events = await prisma.event.findMany({
    include: { users: true },
  });

  return Response.json(events);
}

export async function POST(req: Request) {
  const body = await req.json();

  const { title, date } = body as {
    title: string;
    date: string;
  };

  const event = await prisma.event.create({
    data: {
      title,
      date: new Date(date),
    },
  });

  return Response.json(event);
}
