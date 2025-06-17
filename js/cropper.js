let cropper = null;
let activeImage = null;

const container = document.querySelector("#radix-cropper-dialog");
const buttons = document.querySelectorAll("#radix-cropper-dialog button");
const modal = document.querySelector("#cropper-modal");
const cropperImg = document.querySelector("#cropper-image");
const cropBtn = document.querySelector("#crop-confirm");
const cropInner = document.querySelector("#cropper-modal-inner");
const imgSizingRange = document.querySelector("#cropper-modal-inner input");
imgSizingRange.value = 0;
export function CreateCropperImage() {
  const contentImages = document.querySelectorAll(".content-image");
  
  if (contentImages.length === 0) {
    console.warn("No .content-image elements found");
    return;
  }
  
  contentImages.forEach((img) => {
    if (img.classList.contains("landscape")) return;
    img.addEventListener("mouseenter", () => {
      activeImage = img;
      const rect = img.getBoundingClientRect();
      const dialogHeight = container.offsetHeight;
      container.style.position = "fixed";
      container.style.left = `${rect.left + rect.width / 2}px`;
      container.style.transform = "translateX(-50%)";
      container.style.top = `${rect.top + rect.height / 2}px`;
      container.style.zIndex = 100;

      container.style.top = `${rect.top - dialogHeight - 30}px`;
      img.style.filter = "blur(10px)";
      container.style.display = "flex";


      img.addEventListener("mouseleave", () => {
        container.style.display = "none";
        img.style.filter = "blur(0px)";
      });
    });
  });
  container.addEventListener("mouseenter", () => {
    container.style.display = "flex";
    activeImage.style.filter = "blur(10px)";
  });

  container.addEventListener("mouseleave", () => {
    container.style.display = "none";
    activeImage.style.filter = "blur(0px)";
  });

  buttons[1].addEventListener("click", () => {
    if (!activeImage) return;
    activeImage.style.opacity = 0;
    const rect = activeImage.getBoundingClientRect();
    const { x, y, width, height } = rect;
    centerModal(x, y, width, height);
    showModal();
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
    whiteCanvas.transform = rawCanvas.transform;

    const ctx = whiteCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; 
    ctx.fillRect(0, 0, whiteCanvas.width, whiteCanvas.height ,whiteCanvas.transform);

    ctx.drawImage(rawCanvas, 0, 0);

    const newSrc = whiteCanvas.toDataURL("image/jpeg", 0.7);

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
  cropperImg.onload = () => {
    if (cropper) cropper.destroy();
    cropper = new Cropper(cropperImg, {
      cropBoxMovable: false,
      cropBoxResizable: false,
      background: false,
      responsive: false,
      autoCrop: true,
      autoCropArea: 2,
      dragMode: "move",
      zoomOnWheel: false,
      zoomOnTouch: false,
      ready() {
        const cropBox = cropper.cropBox;
        const viewBox = cropper.viewBox;
        const faceBox = cropper.face;
        const img = viewBox.querySelector("img");

        cropBox.style.transform = "none";
        cropBox.style.height = "100%";
        if (faceBox) {
          console.log("Face box found, applying styles");

        }

        if (img) {
          Object.assign(img.style, {
            transform: "none",
            background: "#ffffff",
          });
        }

        const images = cropper.viewBox.querySelectorAll("img");
        images.forEach((img, index) => {
          if (index === 0) {
            console.log("First image found, applying styles", img);
            
            Object.assign(img.style, {
              opacity: 0,
            });

            const observer = new MutationObserver(() => {
              img.style.transform = "translate(0px, 0px)";
            });

            observer.observe(img, {
              attributes: true,
              attributeFilter: ["style"],
            });
          } else {
            img.style.display = "none";
          }
          imgSizingRange.value = 5,5
          imgSizingRange.addEventListener("input", () => {
            if (!cropper) return;
            const zoomLevel = parseFloat(imgSizingRange.value);
            if(img.index == 0){
              cropper.zoomTo(0.5 + zoomLevel * 0.05);
            }else{
              cropper.zoomTo(0.3 + (zoomLevel-3) * 0.05);
            }
          });
        });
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