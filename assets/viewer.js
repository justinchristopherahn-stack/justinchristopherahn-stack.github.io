// In-page PDF viewer: draws the site's PDFs with PDF.js, so a PDF link never turns into
// a download, whatever the browser (Android Chrome, in-app browsers, "download PDFs"
// settings). An invisible text layer over each page keeps find-in-page and copying.
(async () => {
  const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174";
  const params = new URLSearchParams(location.search);
  const file = params.get("file") || "";
  const title = params.get("title") || "Document";
  const main = document.getElementById("doc-main");
  const status = document.getElementById("doc-status");

  // Only this site's own PDFs.
  if (!/^((papers|slides)\/[a-z0-9-]+|resume)\.pdf$/.test(file)) {
    status.textContent = "Document not found.";
    return;
  }

  document.getElementById("doc-title").textContent = title;
  document.title = `${title} · Justin Ahn`;
  document.getElementById("doc-download").href = file;
  // The back link returns to the page that lists the PDF (Writing is the default).
  const [backHref, backLabel] = file.startsWith("slides/") ? ["research.html", "Research"]
    : file === "resume.pdf" ? ["index.html", "About"]
    : ["writing.html", "Writing"];
  document.getElementById("doc-back").href = backHref;
  document.getElementById("doc-back-label").textContent = backLabel;

  const showFallback = () => {
    status.textContent = "This PDF can't be shown here. ";
    const link = document.createElement("a");
    link.href = file;
    link.textContent = "Open the PDF";
    status.append(link);
  };

  // Opened straight from disk (file://), the browser won't let scripts read the PDF,
  // so hand it to the browser's own viewer in a frame instead.
  if (location.protocol === "file:") {
    const frame = document.createElement("iframe");
    frame.className = "viewer-frame";
    frame.src = file;
    frame.title = title;
    status.remove();
    main.classList.add("framed");
    main.append(frame);
    return;
  }

  if (!window.pdfjsLib) return showFallback();
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS}/pdf.worker.min.js`;

  let pdf;
  try {
    pdf = await pdfjsLib.getDocument(file).promise;
  } catch (err) {
    return showFallback();
  }

  const pages = document.createElement("div");
  pages.className = "viewer-pages";
  status.remove();
  main.append(pages);

  // Text spans size themselves from --scale-factor (CSS px per PDF point).
  const setScale = (box) => {
    const scale = box.clientWidth / Number(box.dataset.width);
    box.style.setProperty("--scale-factor", scale);
    return scale;
  };

  // Draw each page only when it scrolls near view.
  const draw = async (box) => {
    const page = await pdf.getPage(Number(box.dataset.page));
    const pixelViewport = page.getViewport({
      scale: (box.clientWidth / Number(box.dataset.width)) * Math.min(window.devicePixelRatio || 1, 2),
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(pixelViewport.width);
    canvas.height = Math.floor(pixelViewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: pixelViewport }).promise;
    box.append(canvas);
    box.classList.add("drawn");

    // Read the width again: it can change while the canvas draws (a scrollbar appears
    // as pages are added), and PDF.js wants --scale-factor to equal viewport.scale.
    const text = document.createElement("div");
    text.className = "textLayer";
    box.append(text);
    await pdfjsLib.renderTextLayer({
      textContentSource: page.streamTextContent(),
      container: text,
      viewport: page.getViewport({ scale: setScale(box) }),
      textDivs: [],
    }).promise;
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      draw(entry.target);
    });
  }, { root: main, rootMargin: "1200px 0px" });

  // Keep text aligned with the page when the window is resized.
  new ResizeObserver(() => pages.querySelectorAll(".viewer-page").forEach(setScale)).observe(pages);

  for (let n = 1; n <= pdf.numPages; n++) {
    const { width, height } = (await pdf.getPage(n)).getViewport({ scale: 1 });
    const box = document.createElement("div");
    box.className = "viewer-page";
    box.dataset.page = n;
    box.dataset.width = width;
    box.style.aspectRatio = `${width} / ${height}`;
    box.setAttribute("aria-label", `Page ${n} of ${pdf.numPages}`);
    pages.append(box);
    observer.observe(box);
  }
})();
