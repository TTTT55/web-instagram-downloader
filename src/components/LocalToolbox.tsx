"use client";

import { useMemo, useState } from "react";

type ToolId = "data" | "developer" | "utilities" | "security" | "social" | "design";
const tools: { id: ToolId; name: string; desc: string }[] = [
  { id: "data", name: "CSV ↔ JSON", desc: "Convert spreadsheet data and JSON locally" },
  { id: "developer", name: "Developer helpers", desc: "URL encoder, decoder and timestamp converter" },
  { id: "utilities", name: "Quick calculators", desc: "Percentage, ratio and date difference" },
  { id: "security", name: "Password generator", desc: "Create secure passwords with Web Crypto" },
  { id: "social", name: "Social text tools", desc: "Character limits and hashtag organizer" },
  { id: "design", name: "Color & contrast", desc: "HEX, RGB and accessible contrast checker" },
];

function parseCsv(input: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"') { if (quoted && input[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
    else if (ch === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) { if (ch === "\r" && input[i + 1] === "\n") i++; row.push(cell); if (row.some(v => v !== "")) rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  row.push(cell); if (row.some(v => v !== "")) rows.push(row);
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  return rows;
}
function csvCell(value: unknown) { const s = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function hexRgb(hex: string) { const clean = hex.replace("#", ""); if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean)) return null; const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean; return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)); }
function luminance(rgb: number[]) { const v = rgb.map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }

export function LocalToolbox() {
  const [active, setActive] = useState<ToolId>("data");
  const [source, setSource] = useState('name,price\nCoffee,120\nTea,80');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [urlText, setUrlText] = useState("https://example.com/search?q=hello world");
  const [timestamp, setTimestamp] = useState(String(Math.floor(Date.now() / 1000)));
  const [percentBase, setPercentBase] = useState("250");
  const [percentRate, setPercentRate] = useState("18");
  const [ratioW, setRatioW] = useState("1920");
  const [ratioH, setRatioH] = useState("1080");
  const [dateA, setDateA] = useState(new Date().toISOString().slice(0, 10));
  const [dateB, setDateB] = useState(new Date().toISOString().slice(0, 10));
  const [passwordLength, setPasswordLength] = useState(18);
  const [password, setPassword] = useState("");
  const [socialText, setSocialText] = useState("");
  const [hashtags, setHashtags] = useState("#design #web #design #coding");
  const [hex, setHex] = useState("#2E8B57");
  const [foreground, setForeground] = useState("#ffffff");
  const [background, setBackground] = useState("#2E8B57");

  const rgb = useMemo(() => hexRgb(hex), [hex]);
  const contrast = useMemo(() => { const a = hexRgb(foreground), b = hexRgb(background); if (!a || !b) return 0; const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, [foreground, background]);
  const dayDifference = Math.abs(Math.round((Date.parse(dateB + "T00:00:00Z") - Date.parse(dateA + "T00:00:00Z")) / 86400000));

  function run(action: () => string) { try { setError(""); setOutput(action()); } catch (e) { setOutput(""); setError(e instanceof Error ? e.message : "Could not process this input."); } }
  function csvToJson() { const rows = parseCsv(source); if (rows.length < 2) throw new Error("Add a header row and at least one data row."); const [headers, ...data] = rows; return JSON.stringify(data.map(row => Object.fromEntries(headers.map((h, i) => [h.trim(), row[i] ?? ""]))), null, 2); }
  function jsonToCsv() { const data = JSON.parse(source); if (!Array.isArray(data) || !data.length || typeof data[0] !== "object" || data[0] === null) throw new Error("Enter a non-empty JSON array of objects."); const headers = Array.from(new Set(data.flatMap(item => Object.keys(item)))); return [headers.map(csvCell).join(","), ...data.map(item => headers.map(h => csvCell(item[h])).join(","))].join("\n"); }
  function generatePassword() { const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+="; const random = new Uint32Array(passwordLength); crypto.getRandomValues(random); setPassword(Array.from(random, n => chars[n % chars.length]).join("")); }
  function copy(value: string) { void navigator.clipboard?.writeText(value); }

  return <section id="quick-toolbox" className="mx-auto w-full max-w-6xl px-4 pb-12">
    <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.18em] text-brand-600">More free browser tools</p><h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">Everyday tools. No extra server required.</h2><p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">Useful data, developer, utility, security, social and design helpers. Everything runs in your browser.</p></div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">{tools.map(t => <button key={t.id} onClick={() => { setActive(t.id); setOutput(""); setError(""); }} className={`rounded-xl border p-3 text-left text-sm font-bold transition ${active === t.id ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-white" : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{t.name}<span className="mt-1 block text-xs font-normal text-slate-500">{t.desc}</span></button>)}</div>
    <div className="mt-4 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 md:grid-cols-2 md:p-6">
      {active === "data" && <><div><h3 className="font-bold text-slate-900 dark:text-white">CSV and JSON converter</h3><p className="mt-1 text-xs text-slate-500">Paste CSV with a header row or a JSON array of objects.</p><textarea value={source} onChange={e => setSource(e.target.value)} rows={12} className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"/><div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary" onClick={() => run(csvToJson)}>CSV → JSON</button><button className="btn-secondary" onClick={() => run(jsonToCsv)}>JSON → CSV</button></div></div><OutputPanel output={output} error={error} onCopy={copy}/></>}
      {active === "developer" && <><div><h3 className="font-bold text-slate-900 dark:text-white">URL encoder / decoder</h3><textarea value={urlText} onChange={e => setUrlText(e.target.value)} rows={5} className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><div className="mt-3 flex gap-2"><button className="btn-primary" onClick={() => run(() => encodeURIComponent(urlText))}>Encode</button><button className="btn-secondary" onClick={() => run(() => decodeURIComponent(urlText))}>Decode</button></div><h3 className="mt-7 font-bold text-slate-900 dark:text-white">Unix timestamp converter</h3><input value={timestamp} onChange={e => setTimestamp(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><button className="btn-secondary mt-2" onClick={() => run(() => { const n = Number(timestamp); if (!Number.isFinite(n)) throw new Error("Enter a valid timestamp."); const d = new Date(Math.abs(n) < 1e12 ? n * 1000 : n); if (Number.isNaN(d.getTime())) throw new Error("Timestamp is out of range."); return d.toISOString() + "\nLocal: " + d.toLocaleString(); })}>Convert timestamp</button></div><OutputPanel output={output} error={error} onCopy={copy}/></>}
      {active === "utilities" && <><div><h3 className="font-bold text-slate-900 dark:text-white">Percentage calculator</h3><div className="mt-3 grid grid-cols-2 gap-2"><input aria-label="Percentage" type="number" value={percentRate} onChange={e => setPercentRate(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/><input aria-label="Value" type="number" value={percentBase} onChange={e => setPercentBase(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></div><p className="mt-2 text-2xl font-extrabold text-brand-600">{(Number(percentBase) * Number(percentRate) / 100).toLocaleString(undefined, { maximumFractionDigits: 4 })}</p><p className="mt-6 font-bold text-slate-900 dark:text-white">Aspect ratio calculator</p><div className="mt-2 grid grid-cols-2 gap-2"><input aria-label="Width" type="number" value={ratioW} onChange={e => setRatioW(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/><input aria-label="Height" type="number" value={ratioH} onChange={e => setRatioH(e.target.value)} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></div><p className="mt-2 text-xl font-bold text-brand-600">{Number(ratioW) > 0 && Number(ratioH) > 0 ? (() => { const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a; const d = gcd(Number(ratioW), Number(ratioH)); return `${Number(ratioW) / d} : ${Number(ratioH) / d}`; })() : "Enter positive dimensions"}</p></div><div><h3 className="font-bold text-slate-900 dark:text-white">Date difference</h3><label className="mt-3 block text-sm text-slate-500">Start date<input type="date" value={dateA} onChange={e => setDateA(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></label><label className="mt-3 block text-sm text-slate-500">End date<input type="date" value={dateB} onChange={e => setDateB(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"/></label><p className="mt-4 text-3xl font-extrabold text-brand-600">{dayDifference} days</p></div></>}
      {active === "security" && <><div><h3 className="font-bold text-slate-900 dark:text-white">Secure password generator</h3><label className="mt-3 block text-sm text-slate-500">Password length: {passwordLength}<input type="range" min="8" max="64" value={passwordLength} onChange={e => setPasswordLength(Number(e.target.value))} className="mt-2 w-full"/></label><button className="btn-primary mt-4" onClick={generatePassword}>Generate password</button></div><OutputPanel output={password} error="" onCopy={copy}/></>}
      {active === "social" && <><div><h3 className="font-bold text-slate-900 dark:text-white">Social text counter</h3><textarea value={socialText} onChange={e => setSocialText(e.target.value)} rows={7} placeholder="Write a caption or post…" className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><p className="mt-2 text-sm text-slate-500">{socialText.length} characters · {socialText.trim() ? socialText.trim().split(/\s+/).length : 0} words</p><h3 className="mt-5 font-bold text-slate-900 dark:text-white">Hashtag organizer</h3><textarea value={hashtags} onChange={e => setHashtags(e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"/><button className="btn-secondary mt-2" onClick={() => run(() => Array.from(new Set((hashtags.match(/#[\p{L}\p{N}_]+/gu) || []).map(x => x.toLowerCase()))).join(" "))}>Clean & deduplicate hashtags</button></div><OutputPanel output={output} error={error} onCopy={copy}/></>}
      {active === "design" && <><div><h3 className="font-bold text-slate-900 dark:text-white">HEX color converter</h3><input value={hex} onChange={e => setHex(e.target.value)} className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono dark:border-slate-700 dark:bg-slate-950"/>{rgb ? <div className="mt-3 rounded-xl p-5 text-center font-bold text-white" style={{ background: hex }}>Color preview · {hex.toUpperCase()}<p className="mt-2 text-xs font-normal">RGB({rgb.join(", ")})</p></div> : <p className="mt-2 text-sm text-red-500">Enter a valid 3- or 6-digit HEX color.</p>}</div><div><h3 className="font-bold text-slate-900 dark:text-white">WCAG contrast checker</h3><label className="mt-3 block text-sm text-slate-500">Text color<input value={foreground} onChange={e => setForeground(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono dark:border-slate-700 dark:bg-slate-950"/></label><label className="mt-3 block text-sm text-slate-500">Background color<input value={background} onChange={e => setBackground(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 font-mono dark:border-slate-700 dark:bg-slate-950"/></label><div className="mt-3 rounded-xl p-5 text-center" style={{ color: foreground, background }}><strong>Preview text</strong><p className="text-xs">The quick brown fox jumps over the lazy dog.</p></div><p className="mt-3 text-2xl font-extrabold text-brand-600">{contrast.toFixed(2)} : 1</p><p className="text-sm text-slate-500">{contrast >= 7 ? "WCAG AAA" : contrast >= 4.5 ? "WCAG AA for normal text" : contrast >= 3 ? "WCAG AA for large text only" : "Does not meet WCAG AA"}</p></div></>}
    </div>
    <p className="mt-3 text-center text-xs text-slate-400">These tools run client-side. No file contents or input text are sent to the QuickVideoSaver backend.</p>
  </section>;
}

function OutputPanel({ output, error, onCopy }: { output: string; error: string; onCopy: (value: string) => void }) {
  return <div className="min-w-0 rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-sm font-bold text-slate-800 dark:text-white">Result</p>{error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}<pre className="mt-3 min-h-32 whitespace-pre-wrap break-all text-xs text-slate-700 dark:text-slate-300">{output || "Your result will appear here."}</pre><div className="mt-3 flex flex-wrap gap-2"><button className="btn-secondary" disabled={!output} onClick={() => onCopy(output)}>Copy</button><button className="btn-secondary" disabled={!output} onClick={() => { const a = document.createElement("a"); const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" })); a.href = url; a.download = "quickvideosaver-result.txt"; a.click(); URL.revokeObjectURL(url); }}>Download TXT</button></div></div>;
}
