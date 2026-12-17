import {YESTERDAY,foil,lines,total,verdict} from './quote'
function Slip({when,state,now}:{when:string,state:string,now?:boolean}){
 return <table className={now?'slip fresh':'slip'}><caption><b>{when}</b><span>{state}</span></caption><tbody>
 {lines.map(([name,cost])=><tr key={name}><th scope="row">{name}</th><td>{cost}</td></tr>)}
 <tr className="foil"><th scope="row">Foil, just the lettering, at <i data-rate={now?'':undefined}>{YESTERDAY}</i> a sheet</th><td data-foil={now?'':undefined}>{foil(YESTERDAY)}</td></tr>
 </tbody><tfoot><tr><th scope="row">Total</th><td data-total={now?'':undefined}>{total(YESTERDAY)}</td></tr></tfoot></table>
}
// Without scripting the two quotes still read as a pair; the control only appears once it works.
export default function Quotes(){
 return <section className="quotes" aria-label="Try it: change the price of foil">
 <div className="qHead"><h3>Change the price of foil.</h3><p>One order of 1,000 cartons, quoted twice. Every number here is invented.</p></div>
 <div className="qRate" hidden><label htmlFor="foilRate">Foil, per sheet</label><input id="foilRate" type="range" min="1" max="15" step="1" defaultValue={YESTERDAY}/><b data-rate="" aria-hidden="true">{YESTERDAY}</b><button type="button">Reset</button></div>
 <output htmlFor="foilRate">{verdict(YESTERDAY)}</output>
 <div className="slips"><Slip when="Yesterday’s quote" state="Sent"/><Slip when="The next quote" state="Not sent yet" now/></div>
 </section>
}
