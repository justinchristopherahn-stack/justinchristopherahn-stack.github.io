// Abstract toggles: any button with aria-controls opens/closes the panel it names.
document.querySelectorAll("button.pill[aria-controls]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });
});

// Footer year.
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Apple's podcast player only appears in a page with a web address. Opened straight from
// a file (double-clicked in Finder), leave a note in its place instead of a broken frame.
if (location.protocol === "file:") {
  document.querySelectorAll("iframe.podcast-embed").forEach((frame) => {
    const note = document.createElement("p");
    note.className = "podcast-embed podcast-offline";
    note.textContent =
      "Apple's player shows here once the site is online. To see it now, double-click " +
      "“Preview site” in the Website folder.";
    frame.replaceWith(note);
  });
}

// Events: every tile draws its Instagram embed at one fixed width and scales it to the tile.
// Instagram offers each picture in several sizes, among them square crops up to 1080 pixels wide,
// and the browser picks one from the embed's width times the screen's pixel density. Between
// about 720 and 1080 device pixels a crop can win, and the embed stretches it to the post's shape
// (on an iPhone, at 3x, 330px asks for 990 and the 4:5 posters came out squished). So the embed is
// drawn at 330px, about Instagram's minimum, unless that lands in that range; then it is drawn at
// 1100 device pixels, past every crop. style.css reads both values.
const igTiles = document.querySelectorAll(".ig-tile");
if (igTiles.length) {
  const embedWidth = () => {
    const pixels = 330 * (window.devicePixelRatio || 1);
    return pixels > 700 && pixels < 1100 ? 330 * 1100 / pixels : 330;
  };
  const fit = (tile) => {
    const width = embedWidth();
    tile.style.setProperty("--ig-width", width.toFixed(2) + "px");
    tile.style.setProperty("--ig-scale", (tile.clientWidth / width).toFixed(4));
    tile.classList.add("ig-scaled");
  };
  const watcher = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
  igTiles.forEach((tile) => {
    fit(tile);
    watcher.observe(tile);
  });
}
