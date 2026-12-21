import { Desk } from "./desk";
import "./desk.css";

export const metadata = { title:"Administrare | ROFA", robots:{index:false,follow:false} };

export default function Administration() {
  return <section className="desk interior"><div className="container">
    <h1>Administrare ROFA</h1>
    <Desk/>
  </div></section>;
}
