
let cropper = null;
let activeImage = null;

const container = document.querySelector("#radix-cropper-dialog");
const buttons = document.querySelectorAll("#radix-cropper-dialog button");
const modal = document.querySelector("#cropper-modal");
const cropperImg = document.querySelector("#cropper-image");
const cropBtn = document.querySelector("#crop-confirm");
const cropInner = document.querySelector("#cropper-modal-inner");

export function CreateCropperImage() {
  const contentImages = document.querySelectorAll(".content-image");
  if (contentImages.length === 0) {
    console.warn("No .content-image elements found");
    return;
  }

  contentImages.forEach((img, index) => {
    if (index === 13 || index === 15 || index === 17) return;

    img.addEventListener("mouseenter", () => {
      activeImage = img;
      const rect = img.getBoundingClientRect();
      const dialogHeight = container.offsetHeight;
      const spaceAbove = rect.top;

      container.style.position = "fixed";
      container.style.left = `${rect.left + rect.width / 2}px`;
      container.style.transform = "translateX(-50%)";
      container.style.zIndex = 100;

      container.style.top =
        spaceAbove > dialogHeight + 100
          ? `${rect.top - dialogHeight - 30}px`
          : `${rect.bottom}px`;

      img.style.filter = "blur(10px)";
      container.style.display = "flex";

      container.addEventListener("mouseenter", () => {
        container.style.display = "flex";
        img.style.filter = "blur(10px)";
      });

      container.addEventListener("mouseleave", () => {
        container.style.display = "none";
        img.style.filter = "blur(0px)";
      });

      img.addEventListener("mouseleave", () => {
        container.style.display = "none";
        img.style.filter = "blur(0px)";
      });
    });
  });

  buttons[1].addEventListener("click", () => {
    if (!activeImage) return;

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
    const rawCanvas = cropper.getCroppedCanvas({
      maxWidth: 1000,
      maxHeight: 1000,
    });
    
    // 🧪 Create a new canvas with white background
    const whiteCanvas = document.createElement("canvas");
    whiteCanvas.width = rawCanvas.width;
    whiteCanvas.height = rawCanvas.height;
    
    const ctx = whiteCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; // ✅ White background
    ctx.fillRect(0, 0, whiteCanvas.width, whiteCanvas.height);
    
    // Draw the cropped image over the white background
    ctx.drawImage(rawCanvas, 0, 0);
    
    // Generate compressed JPEG with white background
    const newSrc = whiteCanvas.toDataURL("image/jpeg", 0.7);
  
    activeImage.src = newSrc;
  
    const slideDataKey = "pptxSlidesData";
    let slides = JSON.parse(localStorage.getItem(slideDataKey)) || [];
  
    slides = slides.filter(s => s.id !== (activeImage.dataset.id || activeImage.src));
  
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
      console.error("❌ localStorage full:", err.message);
      alert("Storage full. Try cropping fewer or smaller images.");
    }
  
    destroyCropper();
  });
  
}

function centerModal(x, y, width, height) {
  cropInner.style.position = "fixed";
  cropInner.style.left = `${x - 15}px`;
  cropInner.style.top = `${y}px`;
  cropInner.style.width = `${width + 30}px`;
  cropInner.style.height = `${height + 30}px`;
}

function showModal() {
  cropperImg.onload = () => {
    if (cropper) cropper.destroy();
    cropper = new Cropper(cropperImg, {
      aspectRatio: NaN,
      viewMode: 0,
      movable: true,
      cropBoxMovable: false,
      cropBoxResizable: false,
      zoomable: true,
      scalable: false,
      background: false,
      responsive: false,
      dragMode: "move",
      ready() {
        const cropBox = cropper.cropBox;
        const viewBox = cropper.viewBox;
        const faceBox = cropper.face;
        const cropperContainer = cropper.cropper;
        const img = viewBox.querySelector("img");

        cropBox.style.transform = "none";
        cropBox.style.width = "100%";
        cropBox.style.height = "100%";
        if (faceBox) {
          Object.assign(faceBox.style, {
            transform: "none",
            width: "100%",
            height: "100%",
          });
        }

        if (img) {
          Object.assign(img.style, {
            transform: "none",
            background:"#ffffff"
          });
        }

        const images = cropper.viewBox.querySelectorAll("img");
        images.forEach((img, index) => {
          if (index === 0) {
            Object.assign(img.style, {
              display: "block",
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0,
            });

            const observer = new MutationObserver(() => {
              img.style.transform = "translate(-45px, -45px)";
            });

            observer.observe(img, {
              attributes: true,
              attributeFilter: ["style"],
            });
          } else {
            img.style.display = "none";
          }
        });
      },
    });
  };

  cropperImg.src = activeImage.dataset.originalSrc || activeImage.src;
  modal.style.display = "flex";
}

window.addEventListener("click", (e) => {
  if (cropper && !cropInner.contains(e.target)) {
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
