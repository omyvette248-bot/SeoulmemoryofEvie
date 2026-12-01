const bookElement = document.querySelector("#book");
const pages = bookElement.querySelectorAll(".book-page");
const previousButton = document.querySelector("#previous");
const nextButton = document.querySelector("#next");
const pageStatus = document.querySelector("#page-status");
const orientationStatus = document.querySelector("#orientation");
const pageWidth = Number(bookElement.dataset.pageWidth) || 471;
const pageHeight = Number(bookElement.dataset.pageHeight) || 640;

const pageFlip = new St.PageFlip(bookElement, {
  width: pageWidth / 2,
  height: pageHeight / 2,
  size: "stretch",
  minWidth: Math.max(1, Math.round(pageWidth * 0.48)),
  maxWidth: Math.max(1, Math.round(pageWidth * 1.04)),
  minHeight: Math.max(1, Math.round(pageHeight * 0.48)),
  maxHeight: Math.max(1, Math.round(pageHeight * 1.04)),
  drawShadow: true,
  flippingTime: 760,
  usePortrait: true,
  startZIndex: 10,
  autoSize: true,
  maxShadowOpacity: 0.42,
  showCover: true,
  mobileScrollSupport: false,
  clickEventForward: true,
  useMouseEvents: true,
  swipeDistance: 24,
  showPageCorners: true,
  disableFlipByClick: false,
});

let currentPage = 0;
let isTurning = false;
let captionEntrancePending = false;
const captionMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Fit text to the actual contained image, without changing media styles or dimensions.
function fitMemoryCaptions() {}

function fadeBookText(text) {
  if (captionMotion.matches) return;
  text.getAnimations().forEach((animation) => animation.cancel());
  text.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 700,
    easing: "ease-out",
  });
}

function showCaptionEntrance() {
  fitMemoryCaptions();
  if (!captionEntrancePending || isTurning) return;
  captionEntrancePending = false;
  window.dispatchEvent(new Event("memory:pagechange"));
  const visible = pageFlip.getOrientation() === "portrait" || currentPage === 0
    ? [currentPage] : [currentPage, currentPage + 1];
  pages.forEach((page, index) => {
    page.querySelectorAll(".memory-caption, .page-number, .cover-mark, .kicker, h2, .folio, .journal-running-title, .journal-photo-label, .journal-letter-body, .journal-letter-kicker").forEach((text) => {
      text.getAnimations().forEach((animation) => animation.cancel());
      if (visible.includes(index)) fadeBookText(text);
    });
  });
}


function updateControls() {
  const pageCount = pageFlip.getPageCount();
  const lastPage = pageCount - 1;

  previousButton.disabled = currentPage === 0 || isTurning;
  nextButton.disabled = currentPage === lastPage || isTurning;

  if (currentPage === 0) {
    pageStatus.textContent = "Cover";
  } else if (currentPage === lastPage) {
    pageStatus.textContent = "Back cover";
  } else {
    pageStatus.textContent = `${String(currentPage + 1).padStart(2, "0")} / ${String(pageCount).padStart(2, "0")}`;
  }
}

pageFlip.on("flip", (event) => {
  document.querySelectorAll("video").forEach((video) => video.pause());
  currentPage = Number(event.data);
  captionEntrancePending = true;
  requestAnimationFrame(showCaptionEntrance);
  updateControls();
});

pageFlip.on("changeState", (event) => {
  isTurning = event.data !== "read";
  if (!isTurning) showCaptionEntrance();
  updateControls();
});

function updateOrientation(orientation) {
  orientationStatus.textContent = orientation === "portrait" ? "Single page" : "Open spread";
}

pageFlip.on("init", (event) => updateOrientation(event.data.mode));
pageFlip.on("changeOrientation", (event) => updateOrientation(event.data));

pageFlip.loadFromHTML(pages);
updateControls();

previousButton.addEventListener("click", () => {
  if (!isTurning) pageFlip.flipPrev("bottom");
});

nextButton.addEventListener("click", () => {
  if (!isTurning) pageFlip.flipNext("bottom");
});

window.addEventListener("keydown", (event) => {
  if (event.target.closest?.("video") || event.altKey || event.ctrlKey || event.metaKey || isTurning) return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    pageFlip.flipPrev("bottom");
  }

  if (event.key === "ArrowRight" || event.key === " ") {
    event.preventDefault();
    pageFlip.flipNext("bottom");
  }

  if (event.key === "Home") pageFlip.turnToPage(0);
  if (event.key === "End") pageFlip.turnToPage(pageFlip.getPageCount() - 1);
});

// Native video controls handle their own gestures without starting a page turn.
document.querySelectorAll("video").forEach((video) => {
  for (const type of ["pointerdown", "pointermove", "pointerup", "mousedown", "mousemove", "mouseup", "touchstart", "touchmove", "touchend", "click"]) {
    video.addEventListener(type, (event) => event.stopPropagation());
  }
});

// Refit after font/media loading and responsive layout changes.
let captionLayoutFrame;
function scheduleCaptionLayout() {
  cancelAnimationFrame(captionLayoutFrame);
  captionLayoutFrame = requestAnimationFrame(fitMemoryCaptions);
}
document.fonts.ready.then(scheduleCaptionLayout);
document.querySelectorAll(".memory-photo img, .memory-photo video").forEach((media) => {
  media.addEventListener("load", scheduleCaptionLayout);
  media.addEventListener("loadedmetadata", scheduleCaptionLayout);
});
new ResizeObserver(scheduleCaptionLayout).observe(bookElement);
window.addEventListener("resize", scheduleCaptionLayout);
scheduleCaptionLayout();

// Fade the cover and surrounding text once on entry; page text fades on every reveal.
document.fonts.ready.then(() => {
  captionEntrancePending = true;
  showCaptionEntrance();
  document.querySelectorAll(".book-header > *, .controls button, .status > *").forEach(fadeBookText);
});
