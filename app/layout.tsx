import "./globals.css"; import { Archivo } from "next/font/google"; import Nav from "./nav";
const f = Archivo({subsets:["latin"]});
export const metadata = { title:"Digital Heroes Print", description:"Configure, design, proof and order print work" };
export default function L({children}:{children:React.ReactNode}){
  return <html lang="en"><body className={f.className}><Nav/><main className="max-w-5xl mx-auto p-4">{children}</main></body></html>;
}
