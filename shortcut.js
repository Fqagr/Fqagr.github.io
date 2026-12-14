document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    const input = document.querySelector("#query");
    if (input) input.select();
    else location.href = document.querySelector('.nav-links a[href$="timeline.html"]').href + "#query";
  }
});
