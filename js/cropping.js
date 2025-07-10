import { renderThumbnails, savePresentation, saveSlidesToLocalStorage, updateScale, uploadPhoto } from "./utils.js";

let activeImage = null;
let imgId = 0;
let minHeight = 0;
const dialog = document.createElement("div");
const modal = document.querySelector(".cropper-wrapper");
const cropperBox = document.querySelector(".cropper-box");
const cropInner = document.querySelector(".cropper-grid");
const cropBtnsHolder = document.querySelector(".cropper-controls")
const cropSaveBtn = document.querySelector(".save-button")
const saveSlide = document.querySelector(".action.save")
let isEditing = false;

const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');

export function CreateCropperImage() {
  const contentImages = document.querySelectorAll(".content-image");
  if (!contentImages.length) return console.warn("No .content-image found");

  contentImages.forEach((img, index) => {
    if (img.classList.contains("landscape")) return;

    img.parentElement.addEventListener("mouseenter", () => {
      if (isEditing) return;
      activeImage = img;
      imgId = index;
      minHeight = img.parentElement.offsetHeight;
      
      activeImage.style.filter = "blur(8px)";
      const dialog = createCropperDialog(img);
      document.body.appendChild(dialog);

      const cropBtn = dialog.querySelector("button:nth-child(2)");
      const replaceBtn = dialog.querySelector("button:nth-child(1)");

      replaceBtn.addEventListener("click", handleReplace);
      cropBtn.addEventListener("click", () => handleCrop(img , dialog));
      img.parentElement.addEventListener("mouseleave", (e) => {
        if (dialog.contains(e.relatedTarget)) {
          return;
        }
        removeDialog(dialog);
        activeImage.style.filter = "none";
      });
      
      dialog.addEventListener("mouseleave", (e) => {
        if (img.parentElement.contains(e.relatedTarget)) {
          return;
        }
        removeDialog(dialog);
        activeImage.style.filter = "none";
      });
        document.addEventListener("click", (e) => {
            if (e.target !== img && e.target !== img.parentElement && !dialog.contains(e.target)) removeDialog(dialog);
        }, { once: true });
    });
  });
}

function handleReplace(e) {
  e.stopPropagation();
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.style.display = "none";

  input.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const slide = activeImage.closest(".editor-slide");
    const slideId = slide ? slide.dataset.index : null;
    try {
      const newUrl = await uploadPhoto(file, token, slideId, activeImage.src);
      if (newUrl) {
        activeImage.src = `${newUrl}?t=${Date.now()}`;
        activeImage.dataset.originalSrc = newUrl;
        activeImage.style.height = `${minHeight}px`;
        activeImage.style.width = "auto";
        activeImage.style.overflow = "hidden";
        activeImage.style.left  = 0;
        activeImage.style.top  = 0;

      }
    } catch (err) {
      console.error("Upload failed", err);
    }
    saveSlidesToLocalStorage()
    saveSlide.style.display = "flex"
  });

  document.body.appendChild(input);
  input.click();
}

function handleCrop(img , dialog) {
  initializeSliderFromScale()
    if (activeImage) {
        isEditing = true
        removeDialog(dialog)
        activeImage.style.filter = "none";
    }
    const parent = img.closest(".image-wrapper");
    if (!parent) return;
    parent.style.overflow = "unset"
    img.style.cursor = "pointer"
    img.classList.add("draggable")
    img.style.transformOrigin = "top left"
    img.style.top
    const rect = img.parentElement.getBoundingClientRect();
    centerModal( rect);
    showModal();
    if(isEditing){ 
        img.addEventListener("mousedown" , enableTransformDrag(img ,getCurrentScale(img)))
    }else{
        img.removeEventListener("mousedown" , enableTransformDrag(img ,getCurrentScale(img)))
    }

    cropSaveBtn.addEventListener("click" ,()=>cropSave(parent , img))

}
function getCurrentScale(el) {
    const style = window.getComputedStyle(el);
    const transform = style.transform;
  
    if (!transform || transform === "none") return 1;
  
    const matrix = new DOMMatrixReadOnly(transform);
    return matrix.a; // or matrix.d for Y scale (usually same)
  }
  
function enableTransformDrag(element) {
    let isDragging = false;
    let scale = null
    
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
  
    function getCurrentTranslate() {
      const style = window.getComputedStyle(element);
      const matrix = new DOMMatrixReadOnly(style.transform);
      return { x: matrix.m41, y: matrix.m42 };
    }
    
    function onMouseDown(e) {
        if (!isEditing) return;
        
      e.preventDefault();
      isDragging = true;
  
      const { x, y } = getCurrentTranslate();
      currentX = x;
      currentY = y;
  
      startX = e.clientX;
      startY = e.clientY;
  
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
  
      element.style.cursor = "grabbing";
      scale = getCurrentScale(element)
    }
  
    function onMouseMove(e) {
      if (!isDragging) return;
    
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
    
      const translateX = currentX + dx;
      const translateY = currentY + dy;
    
      element.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    
      // Load slidesData
      const slidesData = JSON.parse(localStorage.getItem('slidesData')) || [];
    
      // Get slide by id (imgId must be set somewhere globally)
      const slide = slidesData.find(s => String(s.id) === String(imgId));
      if (slide?.image) {
        slide.image.translateX = translateX;
        slide.image.translateY = translateY;
        slide.image.scale = scale;
      }
    
      // Save updated slidesData back to localStorage
      localStorage.setItem('slidesData', JSON.stringify(slidesData));
    }
    
    
  
    function onMouseUp() {
      isDragging = false;
      element.style.cursor = "grab";
  
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }
    
    element.addEventListener("mousedown", onMouseDown);
    element.style.cursor = "grab";
  }
  



function centerModal(rect) {
  cropInner.style.position = "fixed";
  cropInner.style.left = `${rect.left}px`;
  cropInner.style.top = `${rect.top - 52}px`;
  cropInner.style.width = `${rect.width}px`;
  cropInner.style.height = `${rect.height}px`;
  cropperBox.style.position = "fixed";
  cropperBox.style.left = `${rect.left}px`;
  cropperBox.style.top = `${rect.top- 52}px`;
  cropperBox.style.width = `${rect.width}px`;
  cropperBox.style.height = `${rect.height}px`;
  cropBtnsHolder.style.top= `${rect.top-130}px` 
  
  cropBtnsHolder.style.left= `${rect.left - ((450 - rect.width))/2}px`
  const left = rect.left;
  const top = rect.top - 52;
  const right = rect.left + rect.width;
  const bottom = rect.top - 52 + rect.height;

  const clipPath = `polygon(
    0% 0%,
    0% 100%,
    ${left}px 100%,
    ${left}px ${top}px,
    ${right}px ${top}px,
    ${right}px ${bottom}px,
    ${left}px ${bottom}px,
    ${left}px 100%,
    100% 100%,
    100% 0%
  )`;
  modal.style.clipPath = clipPath
}

function showModal() {
  modal.style.display = "flex";
}


function createCropperDialog(img) {
  const parentRect = img.parentElement
  const rect = parentRect.getBoundingClientRect();  
  dialog.id = "radix-cropper-dialog";
  dialog.style.position = "absolute";
  dialog.style.left = `${rect.left - 20}px`;
  dialog.style.top = `${rect.top - 20}px`;
  dialog.style.width = `${rect.width + 40}px`;
  dialog.style.height = `40px`;
  dialog.style.display = "flex";
  dialog.style.gap = "10px";
  dialog.style.alignItems = "center";
  dialog.style.zIndex = 1000;
  dialog.innerHTML = `
    <button>Заменить</button>
    <button>Обрезать</button>
  `;
  return dialog;
}
const removeDialog = () => {
    if (dialog.parentNode) dialog.remove();
};
const sliderThumb = document.querySelector(".slider-thumb");
const sliderTrack = document.querySelector(".slider-track");
const sliderFill = document.querySelector(".slider-fill");

const scaleMin = 1;
const scaleMax = 2;
const step = 0.01;


function updateSlider(e) {
  const sliderRect = sliderTrack.getBoundingClientRect();
  const thumbWidth = sliderThumb.offsetWidth;

  let position = e.clientX - sliderRect.left - thumbWidth / 2;
  
  position = Math.max(0, Math.min(position, sliderRect.width - thumbWidth));
  sliderThumb.style.left = `${position}px`;

  const percent = position / (sliderRect.width - thumbWidth);
  
  const scale = scaleMin + percent * (scaleMax - scaleMin);
  resizeImage(scale);
}

function resizeImage(passedScale = null) {
  if (!activeImage) return;

  const trackWidth = sliderTrack.offsetWidth;
  const thumbWidth = sliderThumb.offsetWidth;

  let scale;
  if (passedScale !== null) {
    scale = passedScale;
  } else {
    const thumbLeft = parseFloat(sliderThumb.style.left || 0);
    const percent = Math.max(0, Math.min(thumbLeft / (trackWidth - thumbWidth), 1));
    scale = scaleMin + percent * (scaleMax - scaleMin);
  }
  scale = Math.round(scale / step) * step;
  let translateX = 0;
  let translateY = 0;
  const transform = activeImage.style.transform;
  const match = transform.match(/translate\(([-0-9.]+)px,\s*([-0-9.]+)px\)/);
  if (match) {
    translateX = parseFloat(match[1]);
    translateY = parseFloat(match[2]);
  }
  activeImage.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  activeImage.dataset.scaled = scale;

  // Save to localStorage
  const slidesData = JSON.parse(localStorage.getItem("slidesData") || "{}");
  if (imgId) {
    slidesData[imgId] = slidesData[imgId] || {};
    slidesData[imgId].image = slidesData[imgId].image || {};
    slidesData[imgId].image.scaleofImage = scale;
    localStorage.setItem("slidesData", JSON.stringify(slidesData));
  }

  // Update slider UI
  const percent = (scale - scaleMin) / (scaleMax - scaleMin);
  const thumbLeft = percent * (trackWidth - thumbWidth);
  sliderThumb.style.left = `${thumbLeft}px`;
  sliderFill.style.width = `${percent * 100}%`;

}


function initializeSliderFromScale() {
    
    if (!activeImage) return;
    requestAnimationFrame(() => {
      const actualScale = parseFloat(activeImage.dataset.scaled || "1");
      const clampedScale = Math.max(scaleMin, Math.min(scaleMax, actualScale));
      const trackWidth = sliderTrack.offsetWidth;
      const thumbWidth = sliderThumb.offsetWidth;
      const percent = (clampedScale - scaleMin) / (scaleMax - scaleMin);
      
      const thumbLeft = percent * (trackWidth - thumbWidth);
      
      sliderThumb.style.left = `${thumbLeft}px`;
      sliderFill.style.width = `${percent * 100}%`;
      sliderThumb.setAttribute("aria-valuenow", clampedScale.toFixed(2));
      activeImage.dataset.scaled = clampedScale;
      activeImage.dataset.zoom = clampedScale;
    });
}




      sliderThumb.addEventListener("mousedown", (e) => {
        e.preventDefault();

        function onMouseMove(e) {
          updateSlider(e) 
          const trackRect = sliderTrack.getBoundingClientRect();
          const thumbWidth = sliderThumb.offsetWidth;
          let newLeft = e.clientX - trackRect.left - thumbWidth / 2;
          newLeft = Math.max(0, Math.min(newLeft, trackRect.width - thumbWidth));
          sliderThumb.style.left = `${newLeft}px`;
          
        }

        function onMouseUp() {
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
        }

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });

    function cropSave(parent , img){
        modal.style.display = "none"
        parent.style.overflow = "hidden"
        renderThumbnails()
        isEditing = false;
        img.removeEventListener("mousedown" , enableTransformDrag(img ,getCurrentScale(img)))
        img.style.cursor = "default"
        saveSlidesToLocalStorage()
        const currentData = JSON.parse(localStorage.getItem('slidesData')) 
        savePresentation(currentData , token)
        saveSlide.style.display = "flex"
    }