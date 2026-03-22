import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    include: { users: true },
  });

  if (!event) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json(event);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.event.delete({
    where: { id },
  });

  return Response.json({ message: "Deleted" });
}
