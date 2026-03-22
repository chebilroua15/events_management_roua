import prisma from "@/lib/prisma";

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
