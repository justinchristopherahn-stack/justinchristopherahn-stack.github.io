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
