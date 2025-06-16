import './pptxgenjs.js';
import './templates.js';
import './draggable.js';
import './utils.js';
import { initThumbnailsDraggable } from "../js/draggable.js";
import { updateScale, renderThumbnails, initDragAndDrop, saveSlidesToLocalStorage, extractSlideData } from "./utils.js";
import { initTemplateOne } from "../js/templates.js";
import { CreateCropperImage} from './cropper.js';
var slidesData = [];
var originalSlideData = []
const loader = document.getElementById("loader");
setTimeout(() => {
  loader.classList.add("hidden");
}, 1000);

fetch("/Db/slides.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("Ошибка загрузки файла JSON");
    }
    return response.json();
  })
  .then((data) => {
    slidesData = [...data.slides];
    originalSlideData = [...data.slides]
    initThumbnails(slidesData);
    initTemplateOne(slidesData);
    initDragAndDrop(".draggable", ".editor-slide-inner");
    renderThumbnails();
    CreateCropperImage();    
    updateScale()
    saveSlidesToLocalStorage()
    // saveToLocalStorage(originalSlideData,originalSlideData)
  })
  .catch((error) => {
    console.error("Ошибка при загрузке слайдов:", error);
  });

  // function saveToLocalStorage(key, value) {
  //   localStorage.setItem(key, JSON.stringify(value));
  // }
  
function initThumbnails(slidesData) {
  const slidesContainer = document.getElementById("slide-thumbnails");

  slidesContainer.innerHTML = "";

  slidesData.forEach((slide, index) => {
    const slideThumbnail = document.createElement("div");
    slideThumbnail.classList.add("slide-thumbnail");

    const thumbnailActions = document.createElement("div");
    thumbnailActions.classList.add("thumbnail-actions");

    const thumbnailId = document.createElement("div");
    thumbnailId.classList.add("thumbnail-id");
    thumbnailId.textContent = index + 1;

    const thumbnailDrag = document.createElement("div");
    thumbnailDrag.classList.add("thumbnail-drag");
    const dragImg = document.createElement("img");
    dragImg.alt = "";
    thumbnailDrag.appendChild(dragImg);

    thumbnailActions.appendChild(thumbnailId);
    thumbnailActions.appendChild(thumbnailDrag);

    const thumbnail = document.createElement("div");
    thumbnail.classList.add("thumbnail");
    thumbnail.id = `thumbnail_${index}`;
    const thumbnailImg = document.createElement("img");
    thumbnailImg.alt = "";
    thumbnail.appendChild(thumbnailImg);

    slideThumbnail.appendChild(thumbnailActions);
    slideThumbnail.appendChild(thumbnail);

    slidesContainer.appendChild(slideThumbnail);
  });
  updateScale();
  initThumbnailsDraggable();
}