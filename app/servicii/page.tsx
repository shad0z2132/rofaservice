import { pageInfo } from "../../lib/seo";
import { Catalogue, Finder } from "../showcase";
import { Signature } from "../site-shell";

export function generateMetadata() {
  return pageInfo("/servicii", "Servicii auto", "Consultă lista de servicii ROFA sau descrie problema mașinii pentru a afla ce verificare să soliciți.");
}

export default function Services() {
  return <>
    <div className="container interior">
      <p className="kicker"><Signature/>ROFA Service</p>
      <div className="section-lead"><h1 className="page-title">Servicii <em>auto.</em></h1>
        <a className="deep" href="#ghid">Nu știi ce serviciu să alegi?</a></div>
      <Catalogue/>
    </div>
    <Finder/>
  </>;
}
