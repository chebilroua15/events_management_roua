import prisma from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const { userId } = body as { userId: string };

  const event = await prisma.event.update({
    where: { id },
    data: {
      users: {
        connect: { id: userId },
      },
    },
  });

  return Response.json(event);
}
