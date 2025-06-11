let cropper = null;
let activeImage = null;

const container = document.querySelector("#radix-cropper-dialog");
const buttons = document.querySelectorAll("#radix-cropper-dialog button");
const modal = document.querySelector("#cropper-modal");
const cropperImg = document.querySelector("#cropper-image");
const cropBtn = document.querySelector("#crop-confirm");
const cropInner = document.querySelector("#cropper-modal-inner");

export function CreateCropperImage(slidesData) {
  const contentImages = document.querySelectorAll(".content-image");
  if (contentImages.length === 0) {
    console.warn("No .content-image elements found");
    return;
  }

  contentImages.forEach((img , index) => {
    if (index == 13||index == 15||index == 17) {
        return
    }else{

        img.addEventListener("mouseenter", () => {
            activeImage = img;
      const rect = img.getBoundingClientRect();
      const dialogHeight = container.offsetHeight;
      const spaceAbove = rect.top;
      container.style.position = "fixed";
      container.style.left = `${rect.left + rect.width / 2}px`;
      container.style.transform = "translateX(-50%)";
      container.style.zIndex = 100;

      if (spaceAbove > dialogHeight + 100) {
        container.style.top = `${rect.top - dialogHeight - 30}px`;
      } else {
        container.style.top = `${rect.bottom}px`;
      }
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
    })
}
  })
  

  buttons[1].addEventListener("click", () => {
    if (!activeImage) return;

    const rect = activeImage.getBoundingClientRect();
    const { x, y, width, height } = rect;

    centerModal(x, y, width, height);
    showModal();
  });

  cropBtn.addEventListener("click", () => {
    if (!cropper || !activeImage) return;

    // Save original src once
    if (!activeImage.dataset.originalSrc) {
      activeImage.dataset.originalSrc = activeImage.src;
    }

    const canvas = cropper.getCroppedCanvas();
    const newSrc = canvas.toDataURL();
    activeImage.src = newSrc;

    destroyCropper();
  });
}

function centerModal(x, y, width, height) {
  cropInner.style.position = "fixed";
  cropInner.style.left = `${x - 15}px`;
  cropInner.style.top = `${y - 15}px`;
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
          });
        }

        const images = cropper.viewBox.querySelectorAll("img");

        images.forEach((img, index) => {
          if (index === 0) {
            // Only keep the first image visible
            Object.assign(img.style, {
              display: "block",
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0,
            });

            // Prevent Cropper from resetting this
            const observer = new MutationObserver(() => {
              img.style.transform = "translate(-45px, -45px)";
            });
            observer.observe(img, {
              attributes: true,
              attributeFilter: ["style"],
            });
          } else {
            img.style.display = "none"; // Hide duplicates
          }
        });
      },
    });
  };

  // Always load the original image for cropping
  cropperImg.src = activeImage.dataset.originalSrc || activeImage.src;
  modal.style.display = "flex";
}
window.addEventListener("click", (e) => {
    if(cropper){

        if (!cropInner.contains(e.target)) {
            destroyCropper();
        }
    }
  });

function destroyCropper() {
  if (cropper) cropper.destroy();
  cropper = null;
  activeImage = null;
  modal.style.display = "none";
  cropperImg.src = "";
}
