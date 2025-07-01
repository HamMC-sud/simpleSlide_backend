import { renderThumbnails, updateScale, uploadPhoto } from "./utils.js";
let cropper = null;
let activeImage = null;
let maxHeight = 0

const modal = document.querySelector("#cropper-modal");
const cropperImg = document.querySelector("#cropper-image");
const cropBtn = document.querySelector("#crop-confirm");
const cropInner = document.querySelector("#cropper-modal-inner");
const imgSizingRange = document.querySelector("#cropper-modal-inner input");
let initialZoomRange = getInitialZoom();
imgSizingRange.value = initialZoomRange;
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');

imgSizingRange.addEventListener("input", () => {
  if (!cropper || !activeImage) return;
  const zoomLevel = initialZoomRange + parseFloat(imgSizingRange.value) / 20;
  activeImage.dataset.zoom = zoomLevel;
  cropper.zoomTo(zoomLevel);
});

function getInitialZoom() {
  const w = window.innerWidth;
  if (w >= 1920) return 0.7;
  if (w >= 1366) return 0.5;
  return 0.37;
}

export function CreateCropperImage() {
  const contentImages = document.querySelectorAll(".content-image");

  if (contentImages.length === 0) {
    console.warn("No .content-image elements found");
    return;
  }

  contentImages.forEach((img) => {
    if (img.classList.contains("landscape")) return;
    img.addEventListener("mouseenter", (e) => {
      activeImage = img;
      activeImage.style.transition = "filter 0.05s ease";
      activeImage.style.filter = "blur(8px)";
      maxHeight = img.offsetHeight;
      
      const existing = document.querySelector('#radix-cropper-dialog');
      if (existing) existing.remove();

      const rect = img.getBoundingClientRect();

      const dialog = document.createElement('div');
      dialog.id = 'radix-cropper-dialog';
      dialog.display = 'flex';
      dialog.style.position = 'absolute';
      dialog.style.left = `${rect.left - 20}px`;
      dialog.style.top = `${rect.top - 20}px`;
      dialog.style.width = `${rect.width + 40}px`;
      dialog.style.height = `40px`;
      dialog.style.zIndex = 1000;
      dialog.innerHTML = `
      <button>Заменить</button>
      <button>Обрезать</button>
      `;

      document.body.appendChild(dialog);

      const crop = dialog.querySelector("button:nth-child(2)");
      img.addEventListener("mouseleave", (e) => {
        const related = e.relatedTarget;
      activeImage.style.transition = "filter 0.05s ease";

        activeImage.style.filter = "none";
        if (!dialog.contains(related)) {
          if (dialog.parentNode) dialog.remove();
          window.removeEventListener('scroll', removeDialog);
          document.removeEventListener('click', clickOutside);
        }
      });

      const replace = dialog.querySelector("button:nth-child(1)");
      replace.addEventListener("click", (e) => {
        e.stopPropagation();
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.style.display = "none";
      
        input.addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (!file) return;
      
          // Update active image immediately for preview using local URL:
          activeImage.style.opacity = 1;
          activeImage.dataset.originalSrc = activeImage.src;
          activeImage.dataset.zoom = initialZoomRange;
          const slideElement = activeImage.closest('.editor-slide');
          const yourSlideId = slideElement ? slideElement.dataset.index : null;
          // activeImage.onload = () => {
          //   URL.revokeObjectURL(activeImage.src);  
          // };
          try {

            const newUrl = await uploadPhoto(file, token, yourSlideId, activeImage.src);
            if (newUrl) {
              activeImage.src = newUrl;
              activeImage.dataset.originalSrc = newUrl;
              activeImage.style.height = `${ maxHeight }px`;
              activeImage.style.width = `auto`;
              activeImage.style.overflow= "hidden";
            }else{
              console.warn("none newUrl returned from uploadPhoto");
            }

          } catch (err) {
            console.error('Upload failed', err);
          }
        });
      
        document.body.appendChild(input);
        input.click();
        removeDialog();
      });


      const removeDialog = () => {
        if (dialog.parentNode) dialog.remove();
        window.removeEventListener('scroll', removeDialog);
        document.removeEventListener('click', clickOutside);
      };
      const clickOutside = (e) => {
        if (e.target !== img && !dialog.contains(e.target)) {
          removeDialog();
        }
      };
      const mainCont = document.getElementById("main-slides");
      mainCont.addEventListener('scroll', removeDialog, { passive: true });
      document.addEventListener('click', clickOutside);

      crop.addEventListener("click", () => {
        if (!activeImage) return;
        activeImage.style.opacity = 0;
        const rect = activeImage.getBoundingClientRect();
        const { x, y, width, height } = rect;
        centerModal(x, y, width, height);
        showModal();
        removeDialog()
      });
    });
  });

  cropBtn.addEventListener("click", () => {
    if (!cropper || !activeImage) return;

    if (!activeImage.dataset.originalSrc) {
      activeImage.dataset.originalSrc = activeImage.src;
    }
    activeImage.style.opacity = 1;
    const rawCanvas = cropper.getCroppedCanvas({
      maxWidth: 1000,
      maxHeight: 1000,
      transform:"scale(0.95)"
    });

    const whiteCanvas = document.createElement("canvas");
    whiteCanvas.width = rawCanvas.width;
    whiteCanvas.height = rawCanvas.height;

    const ctx = whiteCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, whiteCanvas.width, whiteCanvas.height);
    ctx.drawImage(rawCanvas, 0, 0);

    const newSrc = whiteCanvas.toDataURL("image/jpeg", initialZoomRange);

    activeImage.src = newSrc;

    const slideDataKey = "pptxSlidesData";
    let slides = JSON.parse(localStorage.getItem(slideDataKey)) || [];

    slides = slides.filter(
      (s) => s.id !== (activeImage.dataset.id || activeImage.src)
    );

    const cropData = cropper.getData();
    const cropBox = cropper.getCropBoxData();
    const canvasData = cropper.getCanvasData();

    slides.push({
      id: activeImage.dataset.id || activeImage.src,
      base64: newSrc,
      cropData,
      cropBox,
      canvasData,
    });

    try {
      localStorage.setItem(slideDataKey, JSON.stringify(slides));
    } catch (err) {
      console.error(" localStorage full:", err.message);
      alert("Storage full. Try cropping fewer or smaller images.");
    }
    renderThumbnails();
    updateScale();
    destroyCropper();
  });
}

function centerModal(x, y, width, height) {
  cropInner.style.position = "fixed";
  cropInner.style.left = `${x - 15}px`;
  cropInner.style.top = `${y - 25}px`;
  cropInner.style.width = `${width + 30}px`;
  cropInner.style.height = `${height + 50}px`;
}

function showModal() {
  let zoom = parseFloat(activeImage.dataset.zoom || initialZoomRange);
  if (zoom <= 0) zoom = initialZoomRange;

  cropperImg.onload = () => {
    if (cropper) cropper.destroy();

    cropper = new Cropper(cropperImg, {
      cropBoxMovable: false,
      cropBoxResizable: false,
      background: false,
      responsive: false,
      autoCrop: true,
      autoCropArea: 1,
      dragMode: "move",
      zoomOnWheel: false,
      zoomOnTouch: false,
      ready() {
        cropper.zoomTo(initialZoomRange);
        setTimeout(() => {
          cropper.zoomTo(zoom);
          imgSizingRange.value = (zoom - 0.7) * 20;
        }, 0);
        // imgSizingRange.value = (zoom - 0.7) * 20;
      },
    });
  };

  cropperImg.src = activeImage.dataset.originalSrc || activeImage.src;
  modal.style.display = "flex";
}

window.addEventListener("click", (e) => {
  if (cropper && !cropInner.contains(e.target)) {
    activeImage.style.opacity = 1;
    destroyCropper();
  }
});

function destroyCropper() {
  if (cropper) cropper.destroy();
  cropper = null;
  activeImage = null;
  modal.style.display = "none";
  cropperImg.src = "";
}
