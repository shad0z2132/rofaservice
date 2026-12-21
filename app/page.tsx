import { pageInfo } from "../lib/seo";
import { Atelier } from "./atelier";
import { bucharestDate, serviceOptions } from "../lib/atelier";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ serviciu?: string | string[] }> };

export function generateMetadata() {
  return pageInfo("/", "Service auto multimarcă", "Diagnoză auto, revizii și reparații mecanice. Alege un serviciu pentru mașina ta și solicită o programare.");
}

export default async function Home({ searchParams }: Props) {
  const { serviciu } = await searchParams;
  const initialService = serviceOptions.find((option) => option.id === serviciu)?.id ?? "";
  return <Atelier initialService={initialService} today={bucharestDate()} />;
}
