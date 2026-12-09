"use client";

import { useMemo, useState } from "react";
import { PDFDocument } from "pdf-lib";

type Category = "pdf" | "image" | "developer" | "utilities" | "design" | "files" | "business" | "text" | "media";

const categories: { id: Category; name: string; description: string; icon: string; count: string }[] = [
  { id: "pdf", name: "PDF tools", description: "Create simple PDFs from text", icon: "▤", count: "PDF" },
  { id: "image", name: "Image tools", description: "Resize, compress & convert", icon: "▧", count: "Image" },
  { id: "developer", name: "Developer", description: "JSON, Base64 & UUID tools", icon: "{ }", count: "Code" },
  { id: "utilities", name: "Utilities", description: "Converters & quick calculators", icon: "⌁", count: "Daily" },
  { id: "design", name: "Design", description: "Colors, gradients & CSS", icon: "◈", count: "Design" },
  { id: "files", name: "Files", description: "Inspect files & calculate hashes", icon: "▱", count: "Files" },
  { id: "business", name: "Business", description: "GST, margin & invoice helpers", icon: "▦", count: "Work" },
  { id: "text", name: "Text tools", description: "Count, clean & transform text", icon: "T", count: "Text" },
  { id: "media", name: "Media tools", description: "Inspect local audio & video", icon: "▶", count: "Media" },
];

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createTextPdf(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1240; canvas.height = 1754;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#172033"; ctx.font = "30px Arial";
  const maxWidth = 1080; let y = 100;
  const paragraphs = text.split("\n");
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/); let line = "";
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, 80, y); y += 44; line = word;
        if (y > 1650) break;
      } else line = test;
    }
    if (line && y <= 1650) { ctx.fillText(line, 80, y); y += 54; }
    if (y > 1650) break;
  }
  const jpeg = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Could not render PDF page.")), "image/jpeg", .92));
  const image = new Uint8Array(await jpeg.arrayBuffer());
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;
  const add = (part: Uint8Array) => { chunks.push(part); length += part.length; };
  const obj = (id: number, body: Uint8Array) => { offsets[id] = length; add(enc.encode(`${id} 0 obj\n`)); add(body); add(enc.encode("\nendobj\n")); };
  add(enc.encode("%PDF-1.4\n"));
  obj(1, enc.encode("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, enc.encode("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3, enc.encode("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"));
  offsets[4] = length; add(enc.encode(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`)); add(image); add(enc.encode("\nendstream\nendobj\n"));
  const stream = enc.encode("q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ");
  obj(5, new Uint8Array([...enc.encode(`<< /Length ${stream.length} >>\nstream\n`), ...stream, ...enc.encode("\nendstream")]));
  const xref = length;
  add(enc.encode("xref\n0 6\n0000000000 65535 f \n"));
  for (let i=1;i<=5;i++) add(enc.encode(String(offsets[i]).padStart(10,"0")+" 00000 n \n"));
  add(enc.encode(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  const out = new Uint8Array(length); let pos=0;
  for (const chunk of chunks) { out.set(chunk,pos); pos += chunk.length; }
  return new Blob([out], {type:"application/pdf"});
}

export function ExtraTools() {
  const [active, setActive] = useState<Category>("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [width, setWidth] = useState("1200");
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState("image/jpeg");
  const [text, setText] = useState("");
  const [pdfText, setPdfText] = useState("QuickVideoSaver\n\nWrite your document here...");
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [json, setJson] = useState('{\n  "hello": "world"\n}');
  const [devOutput, setDevOutput] = useState("");
  const [unitValue, setUnitValue] = useState("1");
  const [unitFrom, setUnitFrom] = useState("km");
  const [unitTo, setUnitTo] = useState("mi");
  const [color, setColor] = useState("#dd2a7b");
  const [gradientEnd, setGradientEnd] = useState("#515bd4");
  const [fileInfo, setFileInfo] = useState("");
  const [hash, setHash] = useState("");
  const [mediaInfo, setMediaInfo] = useState<{duration:number;width:number;height:number;type:string}|null>(null);
  const [gstAmount, setGstAmount] = useState("1000");
  const [gstRate, setGstRate] = useState("18");
  const [cost, setCost] = useState("500");
  const [selling, setSelling] = useState("800");
  const [invoiceName, setInvoiceName] = useState("My business");
  const [invoiceItem, setInvoiceItem] = useState("Services");
  const [invoiceAmount, setInvoiceAmount] = useState("1000");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const words = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);
  const chars = text.length;
  const sentences = useMemo(() => text.trim() ? (text.match(/[.!?]+(?=\s|$)/g) || []).length : 0, [text]);
  const conversion = useMemo(() => {
    const n = Number(unitValue) || 0;
    const factors: Record<string,number> = { km:1000, m:1, cm:.01, mm:.001, mi:1609.344, ft:.3048, in:.0254, kg:1, g:.001, lb:.45359237, c:1, f:1 };
    if (unitFrom === "c" && unitTo === "f") return n*9/5+32;
    if (unitFrom === "f" && unitTo === "c") return (n-32)*5/9;
    return n*factors[unitFrom]/factors[unitTo];
  }, [unitValue,unitFrom,unitTo]);

  function selectFile(next?: File) {
    if (!next) return;
    setFile(next); setStatus(""); setFileInfo(""); setHash(""); setMediaInfo(null);
    if (preview) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(next); setPreview(url);
    setFileInfo(`${next.name}\n${next.type || "Unknown file type"}\n${(next.size/1024).toFixed(2)} KB\nLast modified: ${new Date(next.lastModified).toLocaleString()}`);
    if (next.type.startsWith("video/") || next.type.startsWith("audio/")) {
      const el = document.createElement(next.type.startsWith("video/") ? "video" : "audio"); el.preload="metadata";
      el.onloadedmetadata=()=>setMediaInfo({duration:Number.isFinite(el.duration)?el.duration:0,width:next.type.startsWith("video/")?(el as HTMLVideoElement).videoWidth:0,height:next.type.startsWith("video/")?(el as HTMLVideoElement).videoHeight:0,type:next.type});
      el.src=url;
    }
  }

  async function processImage() {
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true); setStatus("");
    try {
      const img=new Image(); img.src=URL.createObjectURL(file); await img.decode();
      const target=Math.max(1,Math.min(12000,Number(width)||img.naturalWidth)); const scale=Math.min(1,target/img.naturalWidth);
      const canvas=document.createElement("canvas"); canvas.width=Math.round(img.naturalWidth*scale); canvas.height=Math.round(img.naturalHeight*scale);
      const ctx=canvas.getContext("2d"); if(!ctx) throw new Error("Canvas unavailable.");
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Export failed.")),format,quality/100));
      saveBlob(blob,`quickvideosaver-image.${format==="image/png"?"png":format==="image/webp"?"webp":"jpg"}`);
      setStatus(`Downloaded ${canvas.width} × ${canvas.height} image · ${(blob.size/1024).toFixed(1)} KB`);
    } catch(e) { setStatus(e instanceof Error?e.message:"Image processing failed."); } finally { setBusy(false); }
  }

  async function mergePdfs() {
    if (pdfFiles.length < 2) { setStatus("Choose at least two PDF files to merge."); return; }
    setBusy(true); setStatus("");
    try { const merged = await PDFDocument.create(); for (const file of pdfFiles) { const source = await PDFDocument.load(await file.arrayBuffer()); const pages = await merged.copyPages(source, source.getPageIndices()); pages.forEach(page => merged.addPage(page)); } const bytes = await merged.save(); saveBlob(new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], { type: "application/pdf" }), "quickvideosaver-merged.pdf"); setStatus(`Merged ${pdfFiles.length} PDF files successfully.`); } catch (e) { setStatus(e instanceof Error ? e.message : "Could not merge these PDFs."); } finally { setBusy(false); }
  }

  async function splitPdf() {
    if (!pdfFiles[0]) { setStatus("Choose a PDF file first."); return; }
    setBusy(true); setStatus("");
    try { const source = await PDFDocument.load(await pdfFiles[0].arrayBuffer()); if (source.getPageCount() < 2) { setStatus("This PDF has only one page."); return; } for (let i=0; i<source.getPageCount(); i++) { const part = await PDFDocument.create(); const [page] = await part.copyPages(source,[i]); part.addPage(page); const bytes=await part.save(); saveBlob(new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer],{type:"application/pdf"}), `page-${i+1}.pdf`); } setStatus(`Exported ${source.getPageCount()} individual pages.`); } catch(e) { setStatus(e instanceof Error ? e.message : "Could not split this PDF."); } finally { setBusy(false); }
  }

  async function makePdf() {
    setBusy(true); setStatus("");
    try { const blob=await createTextPdf(pdfText); saveBlob(blob,"quickvideosaver-document.pdf"); setStatus("Your PDF is ready and has been downloaded."); }
    catch(e) { setStatus(e instanceof Error?e.message:"Could not create PDF."); } finally { setBusy(false); }
  }

  async function calculateHash() {
    if(!file) return;
    const digest=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());
    setHash(Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join(""));
  }

  function downloadText(value:string,name:string,type="text/plain") { saveBlob(new Blob([value],{type}),name); }

  const panelButton = (id:Category,label:string) => <button key={id} type="button" onClick={()=>{setActive(id);setStatus("");}} className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${active===id?"border-brand-500 bg-brand-50 text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white":"border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{label}</button>;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14" id="more-tools">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-brand-600">Explore QuickVideoSaver</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">More than a video downloader.</h2><p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">A growing collection of free online tools for documents, code, design, files and everyday work.</p></div>
        <span className="w-fit rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 dark:bg-slate-800 dark:text-pink-300">Free browser tools</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((c,i)=><button key={c.id} type="button" onClick={()=>{setActive(c.id);setStatus("");document.getElementById("tool-workspace")?.scrollIntoView({behavior:"smooth",block:"start"});}} className={`group rounded-2xl border p-3 text-left transition hover:-translate-y-1 hover:shadow-md ${active===c.id?"border-brand-400 bg-brand-50/70 dark:bg-slate-800":"border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
          <div className={`tool-art tool-art-${c.id}`} aria-hidden="true"><span>{({"pdf":"▤","image":"▧","developer":"{ }","utilities":"⌁","design":"✳","files":"▱","business":"▦","text":"T","media":"▶"} as Record<Category,string>)[c.id]}</span></div>
          <div className="mt-3 flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{c.name}</h3><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{c.count}</span></div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{c.description}</p>
        </button>)}
      </div>
      <div id="tool-workspace" className="mt-7 scroll-mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
          <div className="flex flex-wrap gap-2">{categories.map(c=>panelButton(c.id,c.name))}</div>
          <div className="mt-3"><h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{categories.find(c=>c.id===active)?.name}</h3><p className="text-xs text-slate-500 dark:text-slate-400">Select a tool below and use it instantly. No account required.</p></div>
        </div>
        <div className="grid gap-6 p-5 md:grid-cols-2 md:p-7">
          {active==="pdf" && <><div><h4 className="font-bold text-slate-900 dark:text-white">PDF creator, merger & splitter</h4><p className="mt-1 text-sm text-slate-500">Create a clean, printable PDF document from your text. The document is generated in your browser.</p><textarea value={pdfText} onChange={e=>setPdfText(e.target.value)} rows={12} className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><button onClick={makePdf} disabled={!pdfText.trim()||busy} className="btn-primary mt-3 w-full">{busy?"Working…":"Create & download PDF"}</button><div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700"><p className="text-sm font-bold text-slate-800 dark:text-white">Merge or split existing PDFs</p><input type="file" accept="application/pdf,.pdf" multiple onChange={e=>setPdfFiles(Array.from(e.target.files||[]))} className="mt-3 block w-full text-xs text-slate-500"/><p className="mt-1 text-xs text-slate-400">{pdfFiles.length} PDF file(s) selected</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={mergePdfs} disabled={pdfFiles.length<2||busy} className="btn-secondary">Merge PDFs</button><button onClick={splitPdf} disabled={!pdfFiles.length||busy} className="btn-secondary">Split first PDF into pages</button></div></div></div><div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950"><div className="text-sm font-bold text-slate-800 dark:text-white">PDF workspace</div><div className="mt-4 flex aspect-[3/4] max-h-80 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-6 text-slate-800 shadow-sm"><div className="text-xs font-bold text-slate-400">DOCUMENT PREVIEW</div><p className="mt-5 whitespace-pre-wrap break-words text-xs leading-relaxed">{pdfText.slice(0,900)}</p></div><p className="mt-3 text-xs text-slate-500">This starter PDF tool creates one-page documents. Multi-page, merge and split tools can be added as a separate PDF processing upgrade.</p></div></>}
          {active==="image" && <><div><h4 className="font-bold text-slate-900 dark:text-white">Image compressor, resizer & converter</h4><p className="mt-1 text-sm text-slate-500">Choose an image, set the output width and format, then download the result.</p><input type="file" accept="image/*" onChange={e=>selectFile(e.target.files?.[0])} className="mt-4 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-700"/><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Max width (px)<input type="number" min="1" max="12000" value={width} onChange={e=>setWidth(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"/></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Format<select value={format} onChange={e=>setFormat(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label></div><label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Quality: {quality}%<input type="range" min="10" max="100" value={quality} onChange={e=>setQuality(Number(e.target.value))} className="mt-2 w-full accent-pink-600"/></label><button onClick={processImage} disabled={!file?.type.startsWith("image/")||busy} className="btn-primary mt-4 w-full">Process & download image</button></div><div className="flex min-h-64 items-center justify-center rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">{preview&&file?.type.startsWith("image/")?<img src={preview} alt="Image preview" className="max-h-80 max-w-full object-contain"/>:<p className="text-sm text-slate-400">Image preview appears here</p>}</div></>}
          {active==="developer" && <><div><h4 className="font-bold text-slate-900 dark:text-white">JSON formatter & validator</h4><p className="mt-1 text-sm text-slate-500">Format JSON with indentation or validate its syntax.</p><textarea value={json} onChange={e=>setJson(e.target.value)} rows={11} spellCheck={false} className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"/><div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary" onClick={()=>{try{setJson(JSON.stringify(JSON.parse(json),null,2));setDevOutput("Valid JSON ✓");}catch(e){setDevOutput(e instanceof Error?e.message:"Invalid JSON");}}}>Format & validate</button><button className="btn-secondary" onClick={()=>{try{setDevOutput(btoa(unescape(encodeURIComponent(json))));}catch{setDevOutput("Could not encode text.");}}}>Base64 encode</button><button className="btn-secondary" onClick={()=>setDevOutput(crypto.randomUUID())}>Generate UUID</button></div></div><div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950"><p className="text-sm font-bold text-slate-800 dark:text-white">Output</p><pre className="mt-3 min-h-32 whitespace-pre-wrap break-all text-xs text-slate-600 dark:text-slate-300">{devOutput||"Your result will appear here."}</pre><button className="btn-secondary mt-3" disabled={!devOutput} onClick={()=>void navigator.clipboard?.writeText(devOutput)}>Copy output</button></div></>}
          {active==="utilities" && <><div><h4 className="font-bold text-slate-900 dark:text-white">Unit converter</h4><p className="mt-1 text-sm text-slate-500">Convert common length, weight and temperature units.</p><label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Value<input value={unitValue} onChange={e=>setUnitValue(e.target.value)} type="number" className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 text-base dark:border-slate-700 dark:bg-slate-950"/></label><div className="mt-3 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">From<select value={unitFrom} onChange={e=>setUnitFrom(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">{["km","m","cm","mm","mi","ft","in","kg","g","lb","c","f"].map(x=><option key={x} value={x}>{x.toUpperCase()}</option>)}</select></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">To<select value={unitTo} onChange={e=>setUnitTo(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">{["km","m","cm","mm","mi","ft","in","kg","g","lb","c","f"].map(x=><option key={x} value={x}>{x.toUpperCase()}</option>)}</select></label></div></div><div className="flex flex-col justify-center rounded-2xl bg-slate-50 p-6 dark:bg-slate-950"><p className="text-sm text-slate-500">Converted result</p><p className="mt-2 break-all text-4xl font-extrabold text-slate-900 dark:text-white">{Number.isFinite(conversion)?Number(conversion.toFixed(6)).toLocaleString():"—"}</p><p className="mt-2 text-sm text-slate-500">{unitFrom.toUpperCase()} → {unitTo.toUpperCase()}</p><div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700"><p className="text-xs font-semibold text-slate-500">Quick percentage calculator</p><p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{(Number(unitValue)||0)*.01*18} <span className="text-xs font-normal text-slate-500">18% of entered value</span></p></div></div></>}
          {active==="design" && <><div><h4 className="font-bold text-slate-900 dark:text-white">Color & gradient studio</h4><p className="mt-1 text-sm text-slate-500">Choose two colors and generate a CSS gradient for your project.</p><div className="mt-5 grid grid-cols-2 gap-4"><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Start color<input type="color" value={color} onChange={e=>setColor(e.target.value)} className="mt-2 h-12 w-full cursor-pointer rounded-lg"/></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">End color<input type="color" value={gradientEnd} onChange={e=>setGradientEnd(e.target.value)} className="mt-2 h-12 w-full cursor-pointer rounded-lg"/></label></div><div className="mt-4 rounded-xl p-6 text-center text-sm font-bold text-white" style={{background:`linear-gradient(120deg,${color},${gradientEnd})`}}>Gradient preview</div><div className="mt-3 rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100">background: linear-gradient(120deg, {color}, {gradientEnd});</div><button className="btn-primary mt-3" onClick={()=>void navigator.clipboard?.writeText(`background: linear-gradient(120deg, ${color}, ${gradientEnd});`)}>Copy CSS</button></div><div className="flex flex-col justify-center rounded-2xl bg-slate-50 p-5 dark:bg-slate-950"><p className="text-sm font-bold text-slate-800 dark:text-white">Selected colors</p>{[color,gradientEnd].map(c=><div key={c} className="mt-3 flex items-center gap-3"><span className="h-10 w-10 rounded-lg border border-black/10" style={{background:c}}/><span className="font-mono text-sm text-slate-700 dark:text-slate-200">{c.toUpperCase()}</span></div>)}</div></>}
          {active==="files" && <><div><h4 className="font-bold text-slate-900 dark:text-white">File inspector & SHA-256</h4><p className="mt-1 text-sm text-slate-500">Inspect local file details and calculate a SHA-256 checksum in your browser.</p><input type="file" onChange={e=>selectFile(e.target.files?.[0])} className="mt-4 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-700"/><button onClick={calculateHash} disabled={!file} className="btn-primary mt-4 w-full">Calculate SHA-256</button></div><div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950"><p className="text-sm font-bold text-slate-800 dark:text-white">File information</p><pre className="mt-3 whitespace-pre-wrap break-all text-xs leading-6 text-slate-600 dark:text-slate-300">{fileInfo||"Choose a file to inspect it."}</pre>{hash&&<><p className="mt-4 text-xs font-bold text-slate-500">SHA-256</p><p className="mt-2 break-all font-mono text-xs text-slate-800 dark:text-slate-200">{hash}</p><button className="btn-secondary mt-3" onClick={()=>void navigator.clipboard?.writeText(hash)}>Copy hash</button></>}</div></>}
          {active==="business" && <><div><h4 className="font-bold text-slate-900 dark:text-white">GST calculator</h4><p className="mt-1 text-sm text-slate-500">Calculate GST-inclusive totals from a base amount.</p><label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Base amount (₹)<input type="number" value={gstAmount} onChange={e=>setGstAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></label><label className="mt-3 block text-xs font-semibold text-slate-600 dark:text-slate-300">GST rate<select value={gstRate} onChange={e=>setGstRate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">{["0","5","12","18","28"].map(x=><option key={x} value={x}>{x}%</option>)}</select></label><div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs text-slate-500">GST amount</p><p className="text-xl font-bold text-slate-900 dark:text-white">₹{((Number(gstAmount)||0)*(Number(gstRate)||0)/100).toFixed(2)}</p><p className="mt-2 text-xs text-slate-500">Total with GST</p><p className="text-2xl font-extrabold text-brand-600">₹{((Number(gstAmount)||0)*(1+(Number(gstRate)||0)/100)).toFixed(2)}</p></div></div><div><h4 className="font-bold text-slate-900 dark:text-white">Profit margin calculator</h4><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Cost (₹)<input type="number" value={cost} onChange={e=>setCost(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></label><label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Selling price (₹)<input type="number" value={selling} onChange={e=>setSelling(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></label></div><div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs text-slate-500">Profit</p><p className="text-2xl font-extrabold text-slate-900 dark:text-white">₹{((Number(selling)||0)-(Number(cost)||0)).toFixed(2)}</p><p className="mt-2 text-xs text-slate-500">Margin</p><p className="text-xl font-bold text-brand-600">{Number(selling)>0?(((Number(selling)-Number(cost))/Number(selling))*100).toFixed(2):"0.00"}%</p></div><h4 className="mt-5 font-bold text-slate-900 dark:text-white">Simple invoice export</h4><div className="mt-2 grid grid-cols-2 gap-2"><input value={invoiceName} onChange={e=>setInvoiceName(e.target.value)} placeholder="Business name" className="min-w-0 rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-950"/><input value={invoiceItem} onChange={e=>setInvoiceItem(e.target.value)} placeholder="Item / service" className="min-w-0 rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-950"/><input value={invoiceAmount} onChange={e=>setInvoiceAmount(e.target.value)} type="number" placeholder="Amount" className="min-w-0 rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-950"/></div><button className="btn-secondary mt-2" onClick={()=>downloadText(`Business,Item,Amount\n"${invoiceName}"," ${invoiceItem}",${invoiceAmount}\n`,"quickvideosaver-invoice.csv","text/csv")}>Download invoice CSV</button></div></>}
          {active==="text" && <><div><h4 className="font-bold text-slate-900 dark:text-white">Text toolkit</h4><p className="mt-1 text-sm text-slate-500">Live word counts, character counts and quick text transformations.</p><textarea value={text} onChange={e=>setText(e.target.value)} rows={10} placeholder="Type or paste your text…" className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><div className="mt-3 flex flex-wrap gap-2"><button className="btn-secondary" onClick={()=>setText(text.toUpperCase())}>UPPERCASE</button><button className="btn-secondary" onClick={()=>setText(text.toLowerCase())}>lowercase</button><button className="btn-secondary" onClick={()=>setText(text.replace(/\b\w/g,c=>c.toUpperCase()))}>Title Case</button><button className="btn-secondary" onClick={()=>setText(text.trim().replace(/\s+/g," "))}>Clean spaces</button><button className="btn-secondary" onClick={()=>downloadText(text,"quickvideosaver-text.txt")} disabled={!text}>Download TXT</button></div></div><div className="grid grid-cols-2 content-center gap-3">{[["Words",words],["Characters",chars],["No spaces",chars-text.replace(/\s/g,"").length],["Sentences",sentences],["Paragraphs",text.trim()?text.trim().split(/\n\s*\n/).length:0],["Reading time",`${Math.ceil(words/200)} min`]].map(([k,v])=><div key={String(k)} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs text-slate-500">{k}</p><p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{v}</p></div>)}</div></>}
          {active==="media" && <><div><h4 className="font-bold text-slate-900 dark:text-white">Video & audio inspector</h4><p className="mt-1 text-sm text-slate-500">Read metadata and preview a local media file without uploading it.</p><input type="file" accept="video/*,audio/*" onChange={e=>selectFile(e.target.files?.[0])} className="mt-4 block w-full text-sm text-slate-500"/>{preview&&file?.type.startsWith("video/")&&<video src={preview} controls className="mt-4 max-h-64 w-full rounded-xl bg-black"/>}{preview&&file?.type.startsWith("audio/")&&<audio src={preview} controls className="mt-4 w-full"/>}</div><div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">{mediaInfo?<dl className="space-y-3 text-sm">{[["File",file?.name],["Type",mediaInfo.type],["Duration",`${Math.floor(mediaInfo.duration/60)}m ${Math.floor(mediaInfo.duration%60)}s`],["Resolution",mediaInfo.width?`${mediaInfo.width} × ${mediaInfo.height} px`:"Audio"]].map(([k,v])=><div key={k} className="flex justify-between gap-4 border-b border-slate-200 pb-2 dark:border-slate-700"><dt className="text-slate-500">{k}</dt><dd className="break-all text-right font-semibold text-slate-800 dark:text-slate-200">{v}</dd></div>)}</dl>:<p className="text-sm text-slate-400">Select a media file to see its metadata.</p>}</div></>}
        </div>
        {status&&<p role="status" className="mx-5 mb-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 md:mx-7">{status}</p>}
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">Your selected files are processed locally in your browser. Tools do not upload your files to QuickVideoSaver.</p>
    </section>
  );
}
