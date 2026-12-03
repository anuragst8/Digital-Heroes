export const TAX = 0.18;
export function price(p:any, w:number, h:number, material:string, qty:number){
  const mult = p.materials[material] ?? 1;
  const unitBase = (Number(p.base) + (w*h/100)*Number(p.per_cm2)) * mult;
  const tier = [...p.tiers].sort((a:any,b:any)=>b.min-a.min).find((t:any)=>qty>=t.min);
  const pct = tier?tier.pct:0;
  const unit = unitBase*(1-pct/100);
  const total = unit*qty;
  return {unit, total, pct, tax: total - total/(1+TAX)};
}
export const inr=(n:number)=>"₹"+n.toFixed(2);
