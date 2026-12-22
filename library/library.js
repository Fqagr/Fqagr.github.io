import {annotations} from "./annotations.js";
import {epub, pdf} from "./formats.js";
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const matches = (n, q) => [n.title,n.chapter,n.date,n.text,...n.tags].join(" ").toLowerCase().includes(q);
const link = (b,n) => "?book=" + encodeURIComponent(b.id) + (n ? "&note=" + encodeURIComponent(n.id) : "");
const progressKey = id => "fq.progress." + id;
function progressRow(book) {
  const row = make("div", null, "read-progress");
  const bar = make("progress");
  bar.max = 100;
  bar.setAttribute("aria-label", book.title + "阅读进度");
  bar.value = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey(book.id)));
    if (saved) {
      bar.value = saved.percent;
      row.title = saved.position;
    }
  } catch { /* Storage may be unavailable in private browsing. */ }
  row.append(bar, make("span", bar.value + "%"));
  return row;
}
function shelf(books) {
  const draw = () => {
    const q = $("find").value.trim().toLowerCase();
    $("shelf").replaceChildren();
    for (const b of books) {
      const notes = q ? b.notes.filter(n => matches(n,q)) : [];
      if (!notes.length && !(b.title + b.author).toLowerCase().includes(q)) continue;
      const card = make("div");
      const a = make("a");
      a.href = link(b);
      const cover = make("div",null,"cover");
      cover.dataset.color = b.order % 6;
      cover.append(make("small","FQ  /  " + String(b.order+1).padStart(2,"0")),make("strong",b.title),make("span",b.author));
      if (b.cover) {
        const image = make("img");
        image.src = "library/" + encodeURIComponent(b.id) + "/" + b.cover;
        image.alt = b.title;
        image.onload = () => cover.replaceChildren(image);
      }
      a.append(cover,make("div",b.status + (b.file ? " · 在线阅读" : "") + " · " + b.notes.length + " 篇思考","caption"));
      a.append(progressRow(b));
      card.append(a);
      for (const n of notes) {
        const hit = make("a","↳ " + n.title,"hit");
        hit.href = link(b,n);
        card.append(hit);
      }
      $("shelf").append(card);
    }
    if (!$("shelf").children.length) $("shelf").textContent = "没有找到匹配的书或笔记。";
  };
  $("find").oninput = draw;
  window.addEventListener("pageshow", e => { if (e.persisted) draw(); });
  window.addEventListener("storage", e => {
    if (!e.key || e.key.startsWith("fq.progress.")) draw();
  });
  draw();
}

const params = new URLSearchParams(location.search);
const text = $("text");
const marks = annotations(text, jump);
let book, doc, index = 0, blocks = [], current = 0, zoom = 1, key, pending;
let mode = "all", visible = [], generation = 0;
const message = s => $("msg").textContent = s;
let sectionTargets = new Map();
function activeEntry() {
  const top = text.getBoundingClientRect().top + 26;
  return doc.toc.filter(t=>t.index<index || (t.index===index &&
    (!t.target || sectionTargets.get(t.target)?.getBoundingClientRect().top<=top))).at(-1);
}
const chapter = () => activeEntry()?.label || "";
const anchor = i => "epub:" + (index+1) + ":" + (i+1);
function renderNotes() {
  const q = $("search").value.trim().toLowerCase();
  $("near").disabled = !doc;
  $("near").classList.toggle("chosen",mode==="near");
  $("all").classList.toggle("chosen",mode==="all");
  $("all").textContent = "全部思考 · " + book.notes.length;
  $("notes").replaceChildren();
  for (const n of book.notes) {
    const here = doc && (doc.page ? n.page===index+1 : visible.includes(n.anchor));
    if ((!here && mode==="near") || !matches(n,q)) continue;
    const card = make("details");
    card.open = !!here || pending===n;
    const head = make("summary",n.title);
    const body = make("div");
    body.innerHTML = n.html;
    const meta = make("small",[n.date,n.chapter,n.page && "第 "+n.page+" 页",...n.tags].filter(Boolean).join(" · "));
    card.append(head,meta);
    if (n.anchor || n.page) {
      const btn = make("button","定位原文 ↗");
      btn.onclick = () => locate(n);
      head.onclick = () => { if (!card.open) locate(n); };
      card.append(btn);
    }
    card.append(body);
    $("notes").append(card);
  }
  if (!$("notes").children.length) $("notes").textContent = q ? "没有匹配的思考。" :
    mode==="near" ? "当前位置还没有笔记。" : "还没有思考。打开书后，复制模板到 VS Code 开始写。";
}

function locate(n) {
  pending = n;
  if (!doc) { message("请打开对应版本的本地电子书，随后会自动定位。"); return; }
  const parts = /^epub:(\d+):(\d+)$/.exec(n.anchor);
  if (doc.page && n.page) jump({index:n.page-1});
  else if (doc.chapter && parts) jump({index:+parts[1]-1,block:+parts[2]-1});
  else message("笔记与当前文件格式不匹配。");
}
function track() {
  if (!doc || !key) return;
  const rect = text.getBoundingClientRect();
  const seen = [];
  blocks.forEach((el,i) => {
    const r = el.getBoundingClientRect();
    if (r.bottom>rect.top+1 && r.top<rect.bottom && r.height) seen.push(i);
  });
  const active = activeEntry();
  const selected = doc.toc.length ? doc.toc.indexOf(active) : index;
  const old = $("toc").querySelector(".chosen");
  const btn = $("toc").children[selected];
  if (old !== btn) {
    old?.classList.remove("chosen");
    btn?.classList.add("chosen");
    if (btn) $("left").scrollTop = btn.offsetTop - $("left").offsetTop - 42;
  }
  const next = seen.map(anchor);
  current = seen[0] ?? 0;
  blocks.forEach((el,i)=>{ if (!seen.includes(i)) el.classList.remove("picked"); });
  if (next.join()!==visible.join()) { visible=next; if (mode==="near") renderNotes(); }
  // EPUB spine items vary in length, so this is an estimate of the current position.
  const range = text.scrollHeight - text.clientHeight;
  const fraction = range > 1 ? Math.max(0, Math.min(1, text.scrollTop / range)) : 1;
  const percent = Math.floor(100 * (index + fraction) / doc.count);
  const position = (index + 1) + " / " + doc.count + (doc.page ? " 页" : " 节");
  try {
    localStorage.setItem(key,JSON.stringify({index,scroll:text.scrollTop,zoom}));
    localStorage.setItem(progressKey(book.id), JSON.stringify({percent,position}));
  }
  catch { message("浏览器未允许保存阅读进度。"); }
}
text.onscroll = track;
text.onclick = e => {
  if (e.target.closest("a,mark") || !window.getSelection().isCollapsed) return;
  const i = blocks.findIndex(el=>el.contains(e.target));
  if (i<0) return;
  blocks.forEach(el=>el.classList.remove("picked"));
  blocks[i].classList.add("picked");
  message("已选第 "+(i+1)+" 段，点击「复制笔记模板」记录此处。");
};
async function jump(pos) {
  if (!doc || !Number.isInteger(pos.index) || pos.index<0 || pos.index>=doc.count) return message("位置超出本书范围，请核对版本。");
  const ticket = ++generation;
  try {
    const section = doc.page ? {content:await doc.page(pos.index, Math.max(240,text.clientWidth-40)*zoom)} : doc.chapter(pos.index,jump);
    if (ticket!==generation) return;
    index=pos.index;
    sectionTargets=section.targets || new Map();
    text.style.fontSize = 18*zoom+"px";
    if (doc.page) section.content.style.width = (zoom * 100) + "%";
    text.replaceChildren(section.content);
    marks.load(key,index,!!doc.page,book.id);
    await Promise.allSettled([...text.querySelectorAll("img")].map(img=>img.decode()));
    if (ticket!==generation) return;
    blocks = doc.page ? [] : [...text.querySelectorAll("p,h1,h2,h3,h4,h5,h6,li,figure,pre,div")].filter(el=>
      !el.querySelector("p,h1,h2,h3,h4,h5,h6,li,figure,pre,div") && (el.textContent.trim() || el.querySelector("img")));
    if (!blocks.length && doc.chapter) blocks=[text.firstElementChild];
    const target = pos.target ? section.targets.get(pos.target) : blocks[pos.block];
    text.scrollTop=pos.scroll || 0;
    text.scrollLeft=0;
    if (target) {
      text.scrollTop += target.getBoundingClientRect().top-text.getBoundingClientRect().top-12;
      target.classList.add("picked");
    }
    $("where").textContent=(index+1)+" / "+doc.count+(doc.page?" 页":" 节");
    $("prev").disabled=index===0;
    $("next").disabled=index===doc.count-1;
    $("copy").disabled=false;
    $("pageNo").max=doc.count;
    $("pageNo").value=index+1;
    $("pageNo").disabled=false;

    message((pos.block!=null && !target) ? "找不到对应段落，请核对版本。" : "进度保存在此浏览器 · "+chapter());
    track();
    renderNotes();
    pending=null;
    if (pos.mark) marks.show(pos.mark);
  } catch(e) { message("无法显示此处。"+e.message); }
}
$("file").onchange = async e => {
  const f=e.target.files[0];
  if (!f) return;
  e.target.value="";
  await openBook(f);
};
let opening = 0;
async function openBook(local) {
  const attempt = ++opening;
  message(local ? "正在本地解析…" : "正在加载在线电子书…");
  try {
    let f = local;
    if (!f) {
      const response = await fetch("library/" + encodeURIComponent(book.id) + "/" + encodeURIComponent(book.file));
      if (!response.ok) throw Error("HTTP " + response.status + "，也可以选择本地文件");
      f = new File([await response.blob()], book.file, {lastModified:0});
    }
    const bytes=new Uint8Array(await f.arrayBuffer());
    const next=await (/\.pdf$/i.test(f.name)?pdf:epub)(bytes);
    if (attempt !== opening) { next.clear(); return; }
    doc?.clear();
    doc=next;
    key="fq.read."+book.id+"."+f.size+"."+f.lastModified;
    $("title").textContent=book.title+(local ? " · 本地" : " · 在线");
    let saved;
    try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
    zoom=saved?.zoom || 1;
    $("toc").replaceChildren();
    const list=doc.toc.length ? [...doc.toc] : [];
    if (!list.length) for(let i=0;i<doc.count;i++) list.push({index:i,label:"第 "+(i+1)+(doc.page?" 页":" 节")});
    for(const item of list) {
      const b=make("button",item.label);
      b.dataset.index=item.index;
      b.onclick=()=>jump(item);
      $("toc").append(b);
    }
    mode=pending?"all":"near";
    if (pending && ((next.page && pending.page) || (next.chapter && pending.anchor))) locate(pending);
    else await jump(saved || {index:0});
  } catch(err) { if (attempt === opening) message("打开失败，请检查文件格式和版本。"+err.message); }
}
$("pageNo").onchange=e=>jump({index:Number(e.target.value)-1});
$("prev").onclick=()=>jump({index:index-1});
$("next").onclick=()=>jump({index:index+1});
for(const id of ["small","large"]) $(id).onclick=()=>{
  if (!doc) return;
  zoom=Math.min(2,Math.max(.7,zoom+(id==="large" ? 0.1 : -0.1)));
  jump({index,block:current,scroll:text.scrollTop});
};
$("copy").onclick=async()=>{
  const picked=blocks.findIndex(el=>el.classList.contains("picked"));
  const pos=doc.page?"page: "+(index+1):"anchor: "+anchor(picked<0?current:picked);
  const date=new Date().toLocaleDateString("sv-SE");
  $("template").hidden=true;
  const template=["---","title: 我的思考","date: "+date,"chapter: "+JSON.stringify(chapter()),pos,"tags: []","---",
    ...["核心观点","原理与机制","质疑与局限","跨学科迁移","我的思考"].map(s=>"\n## "+s+"\n")].join("\n");
  try { await navigator.clipboard.writeText(template); message("已复制。请在 library/"+book.id+"/notes/ 新建 Markdown 文件粘贴。"); }
  catch { $("template").hidden=false; $("template").value=template; $("template").select(); }
};
$("all").onclick=()=>{mode="all";$("search").value="";renderNotes();};
$("search").oninput=()=>{mode="all";renderNotes();};
$("near").onclick=()=>{mode="near";$("search").value="";renderNotes();};

try {
  const books=await (await fetch("library/index.json")).json();
  book=books.find(b=>b.id===params.get("book"));
  if (!book) shelf(books);
  else {
    $("home").hidden=true;
    $("reader").hidden=false;
    setupLayout();
    document.title=book.title+" | Fq丶blog";
    $("title").textContent=book.title;
    message("支持 PDF / EPUB · 文件仅在本机解析，不上传。再次选择同一文件可续读。");
    text.append(make("h2",book.title),make("p",book.author),make("p","打开本地电子书开始阅读，或直接浏览公开思考。EPUB 可点选段落，PDF 按页定位。"));
    pending=book.notes.find(n=>n.id===params.get("note"));
    if (pending) $("search").value=pending.title;
    renderNotes();
    if (book.file) await openBook();
  }
} catch { $("shelf").textContent="无法读取书架，请刷新重试。"; }

function setupLayout() {
  const reader = $("reader");
  const columns = reader.querySelector(".columns");
  const storage = "fq.reader.layout";
  const sides = ["left", "right"];
  const settings = {left:15, right:20};
  try { Object.assign(settings, JSON.parse(localStorage.getItem(storage))); } catch {}
  const save = () => {
    try { localStorage.setItem(storage, JSON.stringify(settings)); } catch {}
  };

  // Keep the first visible paragraph at the same offset when the lines reflow.
  function reflow(change) {
    const block = blocks[current];
    const offset = () => block.getBoundingClientRect().top - text.getBoundingClientRect().top;
    const before = block && offset();
    const fraction = text.scrollTop / Math.max(1, text.scrollHeight - text.clientHeight);
    change();
    if (!doc) return;
    if (block) text.scrollTop += offset() - before;
    else text.scrollTop = fraction * (text.scrollHeight - text.clientHeight);
    track();
  }
  function apply() {
    for (const side of sides) {
      const closed = !!settings[side+"Hidden"];
      const button = $("toggle-"+side);
      const split = $("split-"+side);
      const min = side==="left" ? 130 : 184;
      const max = Math.max(min, Math.round(columns.clientWidth*.31));
      const width = Math.min(max, Math.max(min, Math.round(columns.clientWidth*settings[side]/100)));
      columns.style.setProperty("--"+side,width+"px");
      split.setAttribute("aria-valuemin",min);
      split.setAttribute("aria-valuemax",max);
      split.setAttribute("aria-valuenow",width);
      $(side).hidden = split.hidden = closed;
      button.setAttribute("aria-expanded", !closed);
      button.textContent = (closed ? "展开" : "收起") + (side==="left" ? "目录" : "思考");
    }
  }
  for (const side of sides) {
    const split = $("split-"+side);
    const direction = side==="left" ? 1 : -1;
    const toggle = () => {
      reflow(() => {
        settings[side+"Hidden"] = !settings[side+"Hidden"];
        apply();
      });
      save();
    };
    const resize = width => {
      const min = Number(split.getAttribute("aria-valuemin"));
      const max = Number(split.getAttribute("aria-valuemax"));
      settings[side] = Math.min(max,Math.max(min,width))*100/columns.clientWidth;
      reflow(apply);
    };
    $("toggle-"+side).onclick = split.ondblclick = toggle;
    let startX, startWidth;
    split.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      startX = e.clientX;
      startWidth = $(side).offsetWidth;
      split.setPointerCapture(e.pointerId);
      split.classList.add("dragging");
    };
    split.onpointermove = e => {
      if (split.hasPointerCapture(e.pointerId)) resize(startWidth + direction*(e.clientX-startX));
    };
    split.onlostpointercapture = () => {
      split.classList.remove("dragging");
      save();
    };
    split.onkeydown = e => {
      if (e.key==="Enter") return toggle();
      if (!["ArrowLeft","ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      resize($(side).offsetWidth + direction*(e.key==="ArrowRight" ? 16 : -16));
      save();
    };
  }
  const focus = $("focus-mode");
  focus.title = "轻点正文显示或隐藏顶部栏，左右键翻页，Esc 退出";
  let timer;
  function controls(show) {
    clearTimeout(timer);
    reader.classList.toggle("controls-visible", show);
    if (show) timer = setTimeout(() => {
      controls(false);
    }, 4000);
  }
  text.addEventListener("click", e => {
    if (!reader.classList.contains("focus-mode") || e.target.closest("a,mark") || !window.getSelection().isCollapsed) return;
    e.stopImmediatePropagation();
    controls(!reader.classList.contains("controls-visible"));
  }, true);
  reader.querySelector(".turn").addEventListener("click", () => {
    if (reader.classList.contains("controls-visible")) controls(true);
  });
  focus.onclick = () => reflow(() => {
    const active = reader.classList.toggle("focus-mode");
    focus.textContent = active ? "退出专注" : "专注阅读";
    focus.setAttribute("aria-pressed",active);
    controls(false);
    if (active) text.focus({preventScroll:true});
    else {
      apply();
      focus.focus({preventScroll:true});
    }
  });
  document.addEventListener("keydown", e => {
    if (!reader.classList.contains("focus-mode") || $("mark-dialog").open) return;
    if (e.key==="Escape") return focus.click();
    if (e.key==="Tab") controls(true);
    if (e.target.matches("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
      e.preventDefault();
      $(e.key==="ArrowLeft" ? "prev" : "next").click();
    }
  });
  window.addEventListener("resize",apply);
  apply();
}
