import { systems } from "../../lib/systems";
import { pageInfo } from "../../lib/seo";
import { Booking } from "../showcase";
import { bucharestDate,serviceOptions } from "../../lib/atelier";
import { situations } from "../../lib/guide";

export const dynamic = "force-dynamic";
export function generateMetadata() {
  return pageInfo("/programare", "Programare la service", "Alege lucrarea, descrie mașina și propune o zi pentru vizita la ROFA. Confirmăm programarea telefonic.");
}

export default async function Appointment({searchParams}:{searchParams:Promise<{serviciu?:string;situatie?:string;sistem?:string}>}) {
  const {serviciu,situatie,sistem}=await searchParams;
  const initial=serviceOptions.find(s=>s.id===serviciu)?.id ?? "";
  const part=systems.find(item=>item.id===sistem && item.service===initial);
  const note=part ? part.request : situations.find(([key,,service])=>key===situatie && service===initial)?.[1] ?? "";
  return <Booking initial={initial} note={note} today={bucharestDate()}/>;
}
