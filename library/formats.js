// All ebook bytes stay in this tab. Never mount the book's DOM or run its scripts.
const decode = new TextDecoder();
const resolve = (base, ref) => {
  const url = new URL(ref, "https://book.invalid/" + base);
  return [decodeURIComponent(url.pathname.slice(1)), decodeURIComponent(url.hash.slice(1))];
};

export async function epub(bytes) {
  await import("./vendor/index.js");
  const files = window.fflate.unzipSync(bytes);
  function xml(name) {
    if (!files[name]) throw Error("缺少章节文件 " + name);
    const doc = new DOMParser().parseFromString(decode.decode(files[name]), "application/xml");
    if (doc.querySelector("parsererror")) throw Error("无法解析 " + name);
    return doc;
  }
  const opf = xml("META-INF/container.xml").querySelector("rootfile").getAttribute("full-path");
  const pkg = xml(opf);
  const items = [...pkg.querySelectorAll("manifest item")];
  const paths = new Map(items.map(i => [i.id, resolve(opf, i.getAttribute("href"))[0]]));
  const spine = [...pkg.querySelectorAll("spine itemref")].map(i => paths.get(i.getAttribute("idref"))).filter(Boolean);
  const toc = [];
  const ncx = items.find(i => i.getAttribute("media-type") === "application/x-dtbncx+xml");
  const nav = items.find(i => i.getAttribute("properties")?.split(" ").includes("nav"));
  if (nav || ncx) {
    const path = paths.get((nav || ncx).id);
    const doc = xml(path);
    const root = [...doc.querySelectorAll("nav")].find(n => n.getAttribute("epub:type") === "toc") || doc;
    for (const item of root.querySelectorAll(nav ? "a[href]" : "navPoint")) {
      const ref = nav ? item.getAttribute("href") : item.querySelector("content")?.getAttribute("src");
      if (!ref) continue;
      const [name, target] = resolve(path, ref);
      const index = spine.indexOf(name);
      const label = (nav ? item : item.querySelector("navLabel"))?.textContent.trim();
      if (index >= 0 && label) toc.push({ index, label, target });
    }
  }
  if (!spine.length) throw Error("找不到 EPUB 章节");
  const urls = [];
  function clear() { urls.splice(0).forEach(url => URL.revokeObjectURL(url)); }
  function chapter(index, jump) {
    clear();
    const name = spine[index];
    const doc = xml(name);
    const targets = new Map();
    function clean(node) {
      if (node.nodeType === 3) return document.createTextNode(node.data);
      if (node.nodeType !== 1 || /^(script|style|iframe|object|audio|video|link)$/i.test(node.localName)) return "";
      const tag = node.localName.toLowerCase();
      const image = tag === "img" || tag === "image";
      const el = document.createElement(image ? "img" :
        /^(p|div|section|h[1-6]|br|b|i|em|strong|blockquote|ol|ul|li|sup|sub|hr|pre|code|table|tr|td|th|figure|figcaption|a)$/.test(tag) ? tag : "span");
      if (node.id) targets.set(node.id, el);
      if (image) {
        const ref = node.getAttribute("src") || node.getAttribute("xlink:href") || node.getAttribute("href");
        if (!ref) return "";
        const path = resolve(name, ref)[0];
        const type = {jpg:"jpeg",jpeg:"jpeg",png:"png",gif:"gif",webp:"webp"}[path.split(".").pop().toLowerCase()];
        if (!files[path] || !type) return "";
        el.src = URL.createObjectURL(new Blob([files[path]], {type:"image/" + type}));
        urls.push(el.src);
        el.alt = node.getAttribute("alt") || "";
      } else if (tag === "a" && node.hasAttribute("href")) {
        const [path, target] = resolve(name, node.getAttribute("href"));
        if (spine.includes(path)) {
          el.href = "#";
          el.onclick = e => { e.preventDefault(); jump({index:spine.indexOf(path),target}); };
        }
      }
      for (const child of node.childNodes) el.append(clean(child));
      return el;
    }
    return {content:clean(doc.querySelector("body") || doc.documentElement), targets};
  }
  return {toc, count:spine.length, chapter, clear};
}

export async function pdf(bytes) {
  const pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
  const doc = await pdfjs.getDocument({data:bytes, isEvalSupported:false, useSystemFonts:true,
    cMapUrl:new URL("./vendor/cmaps/", import.meta.url).href, cMapPacked:true,
    standardFontDataUrl:new URL("./vendor/standard_fonts/", import.meta.url).href,
    wasmUrl:new URL("./vendor/wasm/", import.meta.url).href}).promise;
  const toc = [];
  async function visit(items) {
    for (const item of items || []) {
      const dest = typeof item.dest === "string" ? await doc.getDestination(item.dest) : item.dest;
      if (dest) {
        const index = Number.isInteger(dest[0]) ? dest[0] : await doc.getPageIndex(dest[0]);
        toc.push({label:item.title, index});
      }
      await visit(item.items);
    }
  }
  await visit(await doc.getOutline());
  async function page(index, width) {
    const p = await doc.getPage(index + 1);
    const scale = width / p.getViewport({scale:1}).width;
    const viewport = p.getViewport({scale:scale * Math.min(2, devicePixelRatio)});
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = width + "px";
    await p.render({canvasContext:canvas.getContext("2d"), viewport}).promise;
    const sheet = document.createElement("div");
    sheet.className = "pdf-sheet";
    sheet.append(canvas);
    canvas.style.width = "100%";
    try {
      const layer = document.createElement("div");
      layer.className = "pdf-words";
      const view = p.getViewport({scale:1});
      const words = new pdfjs.TextLayer({textContentSource:await p.getTextContent(), container:layer, viewport:view});
      await words.render();
      layer.style.width = "100%";
      layer.style.height = "100%";
      for (const span of words.textDivs) {
        const size = parseFloat(span.style.getPropertyValue("--font-height"));
        if (size) span.style.fontSize = (100 * size / view.width) + "cqw";
      }
      sheet.append(layer);
    } catch (error) {
      console.warn("PDF 文字层不可用", error);
    }
    return sheet;
  }
  return {toc, count:doc.numPages, page, clear:() => doc.destroy()};
}
