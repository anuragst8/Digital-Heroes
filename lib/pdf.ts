import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
const MM = 2.8346;
const hex=(c:string)=>{const n=parseInt((c||"#000000").slice(1),16);return rgb(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255);};
export async function buildPdf(design:any, w:number, h:number, bleed:number, rows:any[]=[{}]){
  const doc = await PDFDocument.create(); const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for(const row of rows){
    const page = doc.addPage([(w+2*bleed)*MM,(h+2*bleed)*MM]);
    for(const o of design.objects||[]){
      const text = String(o.text||"").replace(/\{\{(\w+)\}\}/g,(_:any,k:string)=>row[k]??"");
      let size = Number(o.size)||18; const maxW=(w-o.x)*MM;
      while(size>6 && font.widthOfTextAtSize(text,size)>maxW) size-=0.5;
      page.drawText(text,{x:(bleed+o.x)*MM,y:page.getHeight()-(bleed+o.y)*MM-size,size,font,color:hex(o.color)});
    }
  }
  return doc.save();
}
