import { saveSlidesToLocalStorage } from "../js/utils.js";
export function initThumbnailsDraggable() {
  const thumbnails = document.getElementById('slide-thumbnails');
  const mainSlides = document.getElementById('main-slides');

  if (!thumbnails || !mainSlides) return;
  new Sortable(thumbnails, {
    animation: 150,
    scroll: true,
    forceFallback: true,
    scrollSensitivity: 60,
    scrollSpeed: 10,
    onEnd: () => {
      const newThumbnailElements = Array.from(thumbnails.children);
      const newOrder = newThumbnailElements.map(thumbnail =>
        parseInt(thumbnail.dataset.index)
      );

      const slides = Array.from(mainSlides.querySelectorAll('.editor-slide'));
      const sortedSlides = newOrder.map(index => slides[index]);
      sortedSlides.forEach(slide => mainSlides.appendChild(slide));
      sortedSlides.forEach((slide, i) => {
        slide.dataset.index = i;
        slide.id = `slide-${i}`;
      });
      newThumbnailElements.forEach((thumbnail, i) => {
        thumbnail.dataset.index = i;
        const idLabel = thumbnail.querySelector('.thumbnail-id');
        if (idLabel) idLabel.textContent = i + 1;
      });
      saveSlidesToLocalStorage();
    },
  });
}
