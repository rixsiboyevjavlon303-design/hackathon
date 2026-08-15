import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { PublicBoard } from "@/components/board/public-board";

export const dynamic = "force-dynamic";

export default async function BoardPage({ params }: PageProps<"/[locale]/board/[clinicId]">) {
  const { locale, clinicId } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const clinic = await prisma.clinic.findUnique({
    where: { id: clinicId },
    select: { id: true, nameUz: true },
  });
  if (!clinic) notFound();

  return (
    <main>
      <title>
        {clinic.nameUz} — {t("board.title")} | {t("brand.name")}
      </title>
      <PublicBoard clinicId={clinic.id} />
    </main>
  );
}
