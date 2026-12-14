const query = document.querySelector("#query");
const kind = document.querySelector("#kind");
const results = document.querySelector("#results");
const message = document.querySelector("#status");
const params = new URLSearchParams(location.search);
query.value = params.get("q") || "";
kind.value = params.get("kind") || "";
if (location.hash === "#query") query.focus();

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

async function data(name) {
  const response = await fetch("posts/" + name + ".json");
  if (!response.ok) throw new Error(name);
  return response.json();
}

let bodies;
function render(posts) {
  const term = query.value.trim().toLowerCase();
  const state = new URLSearchParams();
  if (term) state.set("q", query.value);
  if (kind.value) state.set("kind", kind.value);
  history.replaceState(null, "", location.pathname + (state.size ? "?" + state : ""));
  results.replaceChildren();
  let month = "";
  let count = 0;
  for (const post of posts) {
    if (kind.value && kind.value !== post.category) continue;
    const body = bodies?.[post.file] || "";
    let excerpt = post.summary;
    if (term && ![post.title, post.summary, post.date, post.subject || ""].some(s => s.toLowerCase().includes(term))) {
      const index = body.toLowerCase().indexOf(term);
      if (index < 0) continue;
      excerpt = (index > 20 ? "…" : "") + body.slice(Math.max(0, index - 20), index + term.length + 35) + "…";
    }
    if (month !== post.date.slice(0, 7)) {
      month = post.date.slice(0, 7);
      results.append(element("h2", month.replace("-", " / ")));
    }
    const link = element("a", "");
    link.href = "posts/post.html?md=" + encodeURIComponent(post.file);
    const detail = element("div", "");
    detail.append(element("strong", post.title), element("p", excerpt));
    link.append(element("time", post.date.slice(5).replace("-", ".")), detail);
    results.append(link);
    count++;
  }
  message.textContent = count ? "共 " + count + " 篇" : "没有找到文章，试试其他关键词或分类。";
  if (term && !bodies) message.textContent += " · 正在加载正文索引";
}

data("post").then(posts => {
  const update = () => render(posts);
  query.oninput = kind.onchange = update;
  update();
  data("search").then(index => {
    bodies = index;
    update();
  }).catch(() => {
    bodies = {};
    update();
    message.after(element("p", "正文索引加载失败，暂时仅搜索文章信息。"));
  });
}).catch(() => { message.textContent = "文章列表加载失败，请刷新重试。"; });
