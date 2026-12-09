"use client";

import { useMemo, useRef, useState } from "react";

type Panel = "image" | "text" | "media";

export function ExtraTools() {
  const [panel, setPanel] = useState<Panel>("image");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [width, setWidth] = useState("1200");
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [text, setText] = useState("");
  const [mediaInfo, setMediaInfo] = useState<{duration:number;width:number;height:number;type:string}|null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);
  const chars = text.length;
  const sentences = useMemo(() => text.trim() ? (text.match(/[.!?]+(?=\s|$)/g) || []).length : 0, [text]);

  function chooseFile(next: File | undefined) {
    if (!next) return;
    setFile(next);
    setResult("");
    setMediaInfo(null);
    if (preview) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(next);
    setPreview(url);
    if (next.type.startsWith("video/") || next.type.startsWith("audio/")) {
      const element = document.createElement(next.type.startsWith("video/") ? "video" : "audio");
      element.preload = "metadata";
      element.onloadedmetadata = () => setMediaInfo({
        duration: Number.isFinite(element.duration) ? element.duration : 0,
        width: next.type.startsWith("video/") ? (element as HTMLVideoElement).videoWidth : 0,
        height: next.type.startsWith("video/") ? (element as HTMLVideoElement).videoHeight : 0,
        type: next.type || "Unknown media",
      });
      element.src = url;
    }
  }

  async function processImage() {
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true); setResult("");
    try {
      const image = new Image();
      const source = URL.createObjectURL(file);
      image.src = source;
      await image.decode();
      const targetWidth = Math.max(1, Math.min(12000, Number(width) || image.naturalWidth));
      const scale = Math.min(1, targetWidth / image.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Your browser could not start the image processor.");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Image export failed.")), format, quality / 100));
      URL.revokeObjectURL(source);
      const outputUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = outputUrl;
      const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
      a.download = `quickvideosaver-image.${ext}`;
      a.click();
      URL.revokeObjectURL(outputUrl);
      setResult(`Done: ${canvas.width} × ${canvas.height} px · ${(blob.size / 1024).toFixed(1)} KB. Original: ${(file.size / 1024).toFixed(1)} KB.`);
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Could not process this image.");
    } finally { setBusy(false); }
  }

  function downloadText(value: string, name: string, type = "text/plain") {
    const url = URL.createObjectURL(new Blob([value], { type }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  const tabs: {id:Panel;label:string;icon:string}[] = [
    {id:"image",label:"Image tools",icon:"▧"},
    {id:"text",label:"Text tools",icon:"T"},
    {id:"media",label:"Media inspector",icon:"▶"},
  ];

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12" id="more-tools">
      <div className="mb-7 text-center">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-600">More from QuickVideoSaver</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Useful tools for your files</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">A growing collection of simple tools. Files are processed locally in your browser wherever possible.</p>
      </div>
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-700">
          {tabs.map(tab => <button key={tab.id} type="button" onClick={() => setPanel(tab.id)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${panel===tab.id ? "bg-brand-50 text-brand-700 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}><span className="mr-2">{tab.icon}</span>{tab.label}</button>)}
        </div>
        <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.1fr] md:p-7">
          {panel === "image" && <>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Image compressor & converter</h3>
              <p className="mt-1 text-sm text-slate-500">Resize an image and export it as JPG, PNG or WebP. Processing happens on your device.</p>
              <label className="mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-brand-500 dark:border-slate-600 dark:bg-slate-800">
                <span className="text-3xl">▧</span><span className="mt-2 text-sm font-semibold text-slate-800 dark:text-white">{file?.name || "Choose an image"}</span><span className="mt-1 text-xs text-slate-500">JPG, PNG, WebP, GIF (first frame)</span>
                <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={e => chooseFile(e.target.files?.[0])}/>
              </label>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Maximum width (px)<input value={width} onChange={e=>setWidth(e.target.value)} type="number" min="1" max="12000" className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"/></label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Output format<select value={format} onChange={e=>setFormat(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
              </div>
              <label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Quality: {quality}%<input type="range" min="10" max="100" value={quality} onChange={e=>setQuality(Number(e.target.value))} className="mt-2 w-full accent-pink-600"/></label>
              <button onClick={processImage} disabled={!file || !file.type.startsWith("image/") || busy} className="btn-primary mt-5 w-full">{busy ? "Processing…" : "Process & download image"}</button>
              {result && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{result}</p>}
            </div>
            <div className="flex min-h-64 items-center justify-center rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              {preview && file?.type.startsWith("image/") ? <img src={preview} alt="Selected image preview" className="max-h-80 max-w-full rounded-lg object-contain"/> : <p className="text-sm text-slate-400">Image preview appears here</p>}
            </div>
          </>}
          {panel === "text" && <>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Text toolkit</h3>
              <p className="mt-1 text-sm text-slate-500">Count words and characters, change letter case, or download your edited text.</p>
              <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Type or paste your text here…" rows={9} className="mt-5 w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-900"/>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-secondary" onClick={()=>setText(text.toUpperCase())}>UPPERCASE</button><button className="btn-secondary" onClick={()=>setText(text.toLowerCase())}>lowercase</button><button className="btn-secondary" onClick={()=>setText(text.replace(/\b\w/g,c=>c.toUpperCase()))}>Title Case</button><button className="btn-secondary" onClick={()=>setText(text.trim().replace(/\s+/g," "))}>Clean spaces</button>
              </div>
            </div>
            <div className="flex flex-col justify-between gap-5">
              <div className="grid grid-cols-2 gap-3">
                {[["Words",words],["Characters",chars],["Characters (no spaces)",chars-text.replace(/\s/g,"").length],["Sentences",sentences],["Paragraphs",text.trim()?text.trim().split(/\n\s*\n/).length:0],["Reading time",`${Math.ceil(words/200)} min`]].map(([label,value])=><div key={String(label)} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p></div>)}
              </div>
              <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={()=>downloadText(text,"quickvideosaver-text.txt")} disabled={!text}>Download .txt</button><button className="btn-secondary" onClick={()=>{void navigator.clipboard?.writeText(text)}} disabled={!text}>Copy text</button><button className="btn-secondary" onClick={()=>setText("")} disabled={!text}>Clear</button></div>
            </div>
          </>}
          {panel === "media" && <>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Video & audio inspector</h3>
              <p className="mt-1 text-sm text-slate-500">Read basic metadata from a local media file without uploading it.</p>
              <label className="mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-brand-500 dark:border-slate-600 dark:bg-slate-800">
                <span className="text-3xl">▶</span><span className="mt-2 text-sm font-semibold text-slate-800 dark:text-white">{file?.name || "Choose a video or audio file"}</span><span className="mt-1 text-xs text-slate-500">Your file stays in this browser</span><input type="file" accept="video/*,audio/*" className="sr-only" onChange={e=>chooseFile(e.target.files?.[0])}/>
              </label>
            </div>
            <div className="flex flex-col justify-center">
              {mediaInfo ? <div className="space-y-3">{[["File name",file?.name],["File size",file ? `${(file.size/1024/1024).toFixed(2)} MB` : ""],["MIME type",mediaInfo.type],["Duration",`${Math.floor(mediaInfo.duration/60)}m ${Math.floor(mediaInfo.duration%60)}s`],...(mediaInfo.width ? [["Resolution",`${mediaInfo.width} × ${mediaInfo.height} px`]] : [])].map(([k,v])=><div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2 text-sm dark:border-slate-700"><span className="text-slate-500">{k}</span><span className="max-w-[65%] break-all text-right font-semibold text-slate-800 dark:text-slate-200">{v}</span></div>)}</div> : <p className="text-center text-sm text-slate-400">Choose a local media file to inspect its metadata.</p>}
              {preview && file?.type.startsWith("video/") && <video src={preview} controls className="mt-4 max-h-52 w-full rounded-xl bg-black"/>}
              {preview && file?.type.startsWith("audio/") && <audio src={preview} controls className="mt-4 w-full"/>}
            </div>
          </>}
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">Local processing is supported by your browser. No file upload is performed by these tools.</p>
    </section>
  );
}
