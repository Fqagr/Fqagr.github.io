const $ = id => document.getElementById(id);

export function annotations(text, jump) {
  const tools = $("mark-tools");
  const dialog = $("mark-dialog");
  let key, index, isPdf, draft, selection, timer;

  let edition, publicItems = [];
  const repo = "Fqagr/Fqagr.github.io";
  const prefix = "[Library] ";
  const status = $("public-status");
  const publish = $("publish-mark");
  let checkPublication = false;
  const localHint = $("mark-info").textContent;

  // Only accept entries authored by the repository owner. Never render issue HTML.
  async function refresh() {
    const items = [];
    try {
      for (let page=1; ; page++) {
        const url = "https://api.github.com/repos/" + repo +
          "/issues?creator=Fqagr&state=open&per_page=100&page=" + page;
        const response = await fetch(url,{credentials:"omit",cache:"no-cache"});
        if (!response.ok) throw Error("GitHub " + response.status);
        const rows = await response.json();
        for (const row of rows) {
          if (row.user?.login !== "Fqagr" || row.pull_request || !row.title.startsWith(prefix)) continue;
          const lines = (row.body || "").replaceAll("\r","").split("\n");
          if (!lines[0].startsWith("FQ-MARK-1 ")) continue;
          try {
            const [version,id,index,start,quote] = JSON.parse(lines[0].slice(10));
            if (typeof version!=="string" || typeof id!=="string" || !/^\d+(-\d+){3}$/.test(id) ||
                !Number.isSafeInteger(index) || index<0 || !Number.isSafeInteger(start) || start<0 ||
                typeof quote!=="string" || !quote) continue;
            items.push({edition:version,id,index,start,end:start+quote.length,quote,
              note:lines.slice(1).join("\n").trim(),issue:row.number});
          } catch { /* Ignore unrelated issues. */ }
        }
        if (rows.length<100) break;
      }
      publicItems=items;
      status.textContent="";
      if (key && !dialog.open && window.getSelection().isCollapsed) render();
    } catch { status.textContent=" 公开批注暂时无法加载，请稍后刷新。"; }
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); }
    catch { return []; }
  }
  function read() {
    const items = publicItems.filter(m=>m.edition===edition);
    return [...items,...readLocal().filter(m=>!items.some(p=>p.id===m.id))];
  }
  function persist(items) {
    try { localStorage.setItem(key, JSON.stringify(items)); }
    catch {
      alert("浏览器无法保存批注，请检查存储权限或剩余空间。");
      return;
    }
    dialog.close();
    window.getSelection().removeAllRanges();
    tools.hidden = true;
    render();
  }

  // Character offsets span inline styles and paragraphs without changing the book.
  function render() {
    const items = read().sort((a,b) => a.index-b.index || a.start-b.start);
    $("mark-count").textContent = items.length;
    const list = $("mark-list");
    list.replaceChildren();
    const page = [];
    const source = text.textContent;
    for (const item of items) {
      const btn = document.createElement("button");
      btn.textContent = (item.issue ? "公开 · " : "本机 · ") + "第 " + (item.index+1) + (isPdf ? " 页 · " : " 节 · ") + (item.note || item.quote);
      btn.onclick = () => item.index===index ? show(item.id) : jump({index:item.index, mark:item.id});
      list.append(btn);
      if (item.index===index && source.slice(item.start,item.end)===item.quote) {
        if (!page.some(m=>m.start<item.end && item.start<m.end)) page.push(item);
      }
    }
    for (const mark of text.querySelectorAll("mark[data-id]")) mark.replaceWith(...mark.childNodes);
    text.normalize();
    if (!page.length) return;
    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let offset = 0;
    for (const node of nodes) {
      const end = offset + node.length;
      for (let i=page.length-1; i>=0; i--) {
        const item = page[i];
        if (item.start>=end || item.end<=offset) continue;
        const range = document.createRange();
        range.setStart(node, Math.max(0,item.start-offset));
        range.setEnd(node, Math.min(node.length,item.end-offset));
        const mark = document.createElement("mark");
        mark.dataset.id = item.id;
        mark.classList.toggle("with-note",!!item.note);
        range.surroundContents(mark);
      }
      offset=end;
    }
  }

  function show(id, scroll=true) {
    const item = read().find(m=>m.id===id);
    if (!item) return;
    const mark = [...text.querySelectorAll("mark")].find(el=>el.dataset.id===id);
    if (scroll && mark) mark.scrollIntoView({block:"center"});
    edit(item,true);
  }
  function edit(item, existing) {
    draft = item;
    tools.hidden = true;
    $("quote").textContent = item.quote;
    $("remark").value = item.note;
    const shared = !!item.issue;
    $("mark-title").textContent = shared ? "站主公开批注" : "我的批注";
    $("remark").readOnly = shared;
    $("mark-remove").hidden = !existing || shared;
    $("mark-save").hidden = shared;
    $("mark-info").textContent = shared ? "由 Fqagr 发布 · 可在 GitHub 查看原记录。" : localHint;
    publish.textContent = shared ? "查看公开记录 ↗" : "公开批注 ↗";
    publish.href = "https://github.com/" + repo + "/issues/" + (item.issue || "new");
    publish.onclick = shared ? null : e=>{
      const note = $("remark").value.trim();
      if (!note) { e.preventDefault(); alert("请先写下批注。"); return; }
      const metadata = [edition,item.id,item.index,item.start,item.quote];
      const params = new URLSearchParams({
        title:prefix + $("title").textContent + " · 第 " + (item.index+1) + (isPdf?" 页":" 节"),
        body:"FQ-MARK-1 " + JSON.stringify(metadata) + "\n\n" + note
      });
      if (params.toString().length>7500) {
        e.preventDefault(); alert("选段或批注太长，请缩短后再发布。"); return;
      }
      checkPublication = true;
      publish.href = "https://github.com/" + repo + "/issues/new?" + params;
    };
    dialog.showModal();
  }
  function save(item) {
    const others = readLocal().filter(m=>m.id!==item.id);
    if (others.some(m=>m.index===index && m.start<item.end && item.start<m.end)) {
      alert("选区和已有划线重叠，请点击原划线编辑，或重新选择。");
      return;
    }
    persist([...others,item]);
  }

  function inspect() {
    tools.hidden = true;
    const sel = window.getSelection();
    if (!key || dialog.open || !sel.rangeCount || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    if (!text.contains(range.commonAncestorContainer)) return;
    const prefix = document.createRange();
    prefix.selectNodeContents(text);
    prefix.setEnd(range.startContainer,range.startOffset);
    const raw = range.toString();
    const quote = raw.trim();
    if (!quote) return;
    const start = prefix.toString().length + raw.indexOf(quote);
    selection = {id:crypto.getRandomValues(new Uint32Array(4)).join("-"),index,start,end:start+quote.length,quote,note:""};
    const rect = range.getBoundingClientRect();
    tools.hidden = false;
    const x = (rect.left+rect.right-tools.offsetWidth)/2;
    tools.style.left = Math.max(6,Math.min(x,innerWidth-tools.offsetWidth-6))+"px";
    tools.style.top = Math.max(6,Math.min(innerHeight-tools.offsetHeight-6,
      rect.top>tools.offsetHeight+12 ? rect.top-tools.offsetHeight-8 : rect.bottom+8))+"px";
  }
  document.addEventListener("selectionchange",()=>{
    clearTimeout(timer);
    timer = setTimeout(inspect,120);
  });
  tools.onpointerdown = e=>e.preventDefault();
  $("underline").onclick = ()=>save(selection);
  $("annotate").onclick = ()=>edit(selection,false);
  $("mark-close").onclick = ()=>dialog.close();
  $("mark-remove").onclick = ()=>{
    if (confirm("删除这处划线和批注？")) persist(readLocal().filter(m=>m.id!==draft.id));
  };
  $("mark-form").onsubmit = e=>{
    e.preventDefault();
    if (draft.issue) return;
    save({...draft,note:$("remark").value.trim()});
  };
  text.addEventListener("click",e=>{
    const mark = e.target.closest("mark[data-id]");
    if (!mark || !window.getSelection().isCollapsed) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    show(mark.dataset.id,false);
  },true);
  text.addEventListener("scroll",()=>{
    tools.hidden=true;
    clearTimeout(timer);
    if (!window.getSelection().isCollapsed) timer=setTimeout(inspect,200);
  });
  return {
    show,
    load(file,position,pdf,bookId) {
      const first = !key;
      edition = bookId + (pdf ? ":pdf" : ":epub") + ":" + file.split(".").at(-2);
      key = "fq.marks." + file;
      index = position;
      isPdf = pdf;
      if (first) {
        refresh();
        window.addEventListener("focus",()=>{
          if (!checkPublication) return;
          checkPublication = false;
          refresh().then(()=>{
            if (dialog.open && draft && !draft.issue) {
              const published = publicItems.find(m=>m.edition===edition && m.id===draft.id);
              if (published && published.note===$("remark").value.trim()) {
                dialog.close();
                window.getSelection().removeAllRanges();
                render();
              }
            }
          });
        });
        dialog.addEventListener("close",()=>{ if (publish.href.includes("/new?")) { window.getSelection().removeAllRanges(); refresh(); } });
      }
      tools.hidden = true;
      render();
    }
  };
}
