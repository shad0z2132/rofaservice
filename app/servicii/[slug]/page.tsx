import { pageInfo } from "../../../lib/seo";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { services } from "../../../lib/atelier";
import { guides } from "../../../lib/guide";
import { Questions, Signature } from "../../site-shell";

type Props={params:Promise<{slug:string}>};
async function lookup({params}: Props) {
  const {slug} = await params;
  return services.find(s=>s.id===slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await lookup(props);
  return pageInfo("/servicii/"+item.id,item.name,guides[item.id].intro);
}
export default async function Detail(props: Props) {
  const item = await lookup(props);
  const guide=guides[item.id];
  return <>
    <section className="cover">
      <img src={"/media/"+item.photo+".webp"} alt=""/>
      <div className="container"><a className="kicker" href="/servicii">Toate serviciile</a>
      <h1 className="page-title">{guide.title} <em>{guide.end}.</em></h1>
      <p className="lead">{guide.intro}</p>
      <a className="button primary" href={"/programare?serviciu="+item.id}><CalendarDays size={18}/>{item.action}</a></div>
    </section>
    <section className="visit section-pad"><div className="container visit-grid">
      <div><p className="kicker"><Signature/>În atelier</p><h2>Ce presupune lucrarea<span>?</span></h2><p className="lead">{guide.tip}</p></div>
      <div>{guide.points.map(([title,text],i)=><article className="point" key={title}><b>0{i+1}</b><div><h3>{title}</h3><p>{text}</p></div></article>)}
      <Questions items={[{question:guide.question,answer:guide.answer},...guide.faq]}/>
      <a className="deep" href={"/programare?serviciu="+item.id}>{item.action}</a></div>
    </div></section>
    <nav className="container related" aria-label="Alte servicii">{services.filter(s=>s!==item).map(s=>
      <a key={s.id} href={"/servicii/"+s.id}>{s.name}</a>)}</nav>
  </>;
}
