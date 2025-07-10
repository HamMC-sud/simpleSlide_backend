
function pxToIn(px) {
  return px / 110;
}

const imageCache = new Map();
const successfulMethods = new Map();
async function tryDirectImageLoad(imageUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const attempts = [
      () => { img.crossOrigin = 'anonymous'; img.src = imageUrl; },
      () => { img.crossOrigin = 'use-credentials'; img.src = imageUrl; },
      () => { img.crossOrigin = null; img.src = imageUrl; },
      () => { img.src = imageUrl; }
    ];

    let attemptIndex = 0;
    img.onload = function () {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = this.naturalWidth;
        canvas.height = this.naturalHeight;
    
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const operations = ['source-over', 'multiply', 'screen'];
        for (let op of operations) {
          try {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
    
            ctx.globalCompositeOperation = op;
            ctx.drawImage(this, 0, 0);
    
            const dataURL = canvas.toDataURL('image/png');
            if (dataURL && dataURL !== 'data:,') {
              resolve(dataURL);
              return;
            }
          } catch (e) {
            continue;
          }
        }
        reject(new Error('Canvas conversion failed'));
      } catch (error) {
        reject(error);
      }
    };
    

    img.onerror = function () {
      attemptIndex++;
      if (attemptIndex < attempts.length) {
        attempts[attemptIndex]();
      } else {
        reject(new Error('All direct load attempts failed'));
      }
    };

    attempts[0]();
  });
}

async function tryCanvasConversion(imageUrl) {
  return new Promise((resolve, reject) => {
    let canvas = document.getElementById('hiddenCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'hiddenCanvas';
      canvas.style.display = 'none';
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.crossOrigin = 'anonymous';

    img.onload = function () {
      try {
        canvas.width = this.naturalWidth;
        canvas.height = this.naturalHeight;

        const operations = ['source-over', 'multiply', 'screen'];

        for (let op of operations) {
          try {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = op;
            ctx.drawImage(this, 0, 0);
            const dataURL = canvas.toDataURL('image/jpeg', 0.8);
            if (dataURL && dataURL !== 'data:,') {
              resolve(dataURL);
              return;
            }
          } catch (e) {
            continue;
          }
        }
        reject(new Error('Canvas conversion failed'));
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => reject(new Error('Image load failed for canvas'));
    img.src = imageUrl;
  });
}

async function tryFetchMethods(imageUrl) {
  const strategies = [
    { mode: 'cors', credentials: 'omit' },
    { mode: 'no-cors' },
    { mode: 'cors', credentials: 'include' },
    { mode: 'same-origin' },
    { cache: 'no-cache', mode: 'cors' },
    { cache: 'force-cache', mode: 'cors' }
  ];

  for (let strategy of strategies) {
    try {
      const response = await fetch(imageUrl, strategy);

      if (response.ok || response.type === 'opaque') {
        const blob = await response.blob();
        if (blob.size > 0) {
          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }
      }
    } catch {

    }
  }

  throw new Error('All fetch strategies failed');
}

async function convertImageToBase64(imageUrl) {
  if (imageUrl.startsWith('data:image/')) {
    return imageUrl;
  }

  if (imageCache.has(imageUrl)) {
    return imageCache.get(imageUrl);
  }

  const methods = [
    { name: 'direct', func: tryDirectImageLoad },
    { name: 'canvas', func: tryCanvasConversion },
    { name: 'fetch', func: tryFetchMethods }
  ];

  if (successfulMethods.has(imageUrl)) {
    const successfulMethod = successfulMethods.get(imageUrl);
    const method = methods.find(m => m.name === successfulMethod);
    if (method) {
      try {
        const result = await method.func(imageUrl);
        imageCache.set(imageUrl, result);
        return result;
      } catch (error) {
        console.warn(`Previously successful method ${successfulMethod} failed:`, error);
      }
    }
  }

  for (let method of methods) {
    try {
      const result = await method.func(imageUrl);
      imageCache.set(imageUrl, result);
      successfulMethods.set(imageUrl, method.name);
      return result;
    } catch (error) {
      console.warn(`Method ${method.name} failed:`, error);
    }
  }

  throw new Error('All image conversion methods failed');
}

export async function generatePptxFromSlides(slidesData) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";

  for (const slide of slidesData) {
    const pptSlide = pptx.addSlide();

    if (slide.background) {
      pptSlide.addImage({
        data: slide.background,
        x: 0,
        y: 0,
        w: "100%",
        h: "100%",
      });
    }

    if (slide.image && slide.image.src) {
      try {
        let imgBase64 = slide.image.src.startsWith("data:")
          ? slide.image.src
          : await convertImageToBase64(slide.image.src);
    
        if (slide.style !== "landscape") {
            const div = document.querySelectorAll("#main-slides .editor-slide-scaler")[slidesData.indexOf(slide)];
            const wrapper = div.querySelector(".image-wrapper");
            const img = wrapper?.querySelector("img");
          
            if (img && wrapper) {
              const wrapperRect = wrapper.getBoundingClientRect();
              const imgRect = img.getBoundingClientRect();
          
              const cropLeft = wrapperRect.left - imgRect.left;
              const cropTop = wrapperRect.top - imgRect.top;
              const cropWidth = Math.min(wrapperRect.width, imgRect.width - cropLeft);
              const cropHeight = Math.min(wrapperRect.height, imgRect.height - cropTop);
          
              const imageElement = new Image();
              imageElement.src = imgBase64;
          
              await new Promise((resolve) => (imageElement.onload = resolve));
          
              const scaleX = imageElement.width / imgRect.width;
              const scaleY = imageElement.height / imgRect.height;
          
              const canvas = document.createElement("canvas");
              canvas.width = cropWidth * scaleX;
              canvas.height = cropHeight * scaleY;
              const ctx = canvas.getContext("2d");
          
              ctx.drawImage(
                imageElement,
                cropLeft * scaleX, cropTop * scaleY,  // Source crop start
                cropWidth * scaleX, cropHeight * scaleY,  // Source crop size
                0, 0,
                canvas.width, canvas.height  // Destination canvas size
              );
          
              const croppedBase64 = canvas.toDataURL("image/png");
          
              // Export cropped image at wrapper position
              if(slide.img_wrapper.x > 800){
                pptSlide.addImage({
                  data: croppedBase64,
                  x: pxToIn(slide.img_wrapper.x)-0.25,
                  y: pxToIn(slide.img_wrapper.y),
                  w: pxToIn(slide.img_wrapper.w)-0.2,
                  h: pxToIn(slide.img_wrapper.h)-0.2,
                  fill: { color: "transparent" },
                });
              }else{
                pptSlide.addImage({
                  data: croppedBase64,
                  x: pxToIn(slide.img_wrapper.x),
                  y: pxToIn(slide.img_wrapper.y),
                  w: pxToIn(slide.img_wrapper.w)-0.2,
                  h: pxToIn(slide.img_wrapper.h)-0.2,
                  fill: { color: "transparent" },
                });
              }
            
          }
        } else if (slide.style === "landscape") {
          imgBase64 = await applyImageOpacity(imgBase64, 0.8);
          const imageClassList = slide.imageClasses || [];
    
          if (imageClassList.includes("bottom")) {
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y + 400),
              w: pxToIn(slide.image.w - 40),
              h: "53%",
              fill: { color: "transparent" },
            });
          } else if (imageClassList.includes("left")) {
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y),
              w: "60%",
              h: pxToIn(slide.image.h)-0.2,
              fill: { color: "transparent" },
            });
          } else if (imageClassList.includes("threetext")) {
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y),
              w: pxToIn(slide.image.w)-0.3,
              h: "70%",
              fill: { color: "transparent" },
            });
          }
        }
      } catch (e) {
        console.warn("Failed to add slide image:", e);
      }

    }
    function applyImageOpacity(imgBase64, opacity = 0.8) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
    
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.globalAlpha = opacity;
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = reject;
        img.src = imgBase64;
      });
    }
    if (slide.author_slide.author) {
      const authorRichText = slide.author_slide.author.map(item => {
        if (item.type === 'text') {
          return {
            text: item.value + ' ',
            options: {
              fontSize: 10,
              color: '#000000',
            }
          };
        } else if (item.type === 'link') {
          return {
            text: item.value + ' ',
            options: {
              fontSize: 10,
              color: '0000EE',
              underline: true,
              hyperlink: { url: item.url },
            }
          };
        }
      });
    
      pptSlide.addText(authorRichText, {
        x: pxToIn(slide.author_slide?.x || 50),
        y: pxToIn(slide.author_slide?.y || 450),
        w: pxToIn(slide.author_slide?.w + 200 || 300),
        h: pxToIn(slide.author_slide?.h || 30),
        align: 'left',
      });
    }
    if (slide.author_pres) {
      const authorPresRichText = slide.author_pres.author.map(item => {
        if (item.type === 'text') {
          return {
            text: item.value + ' ',
            options: {
              fontSize: 10,
              color: '#000000',
            }
          };
        } else if (item.type === 'link') {
          return {
            text: item.value + ' ',
            options: {
              fontSize: 10,
              color: '0000EE',
              underline: true,
              hyperlink: { url: item.url },
            }
          };
        }
      });
    
      pptSlide.addText(authorPresRichText, {
        x: pxToIn(slide.author_pres?.x || 50),
        y: pxToIn(slide.author_pres?.y || 450),
        w: pxToIn(slide.author_pres?.w + 200 || 300),
        h: pxToIn(slide.author_pres?.h || 30),
        align: 'left',
      });
    }
    
    if (slide.title && slide.title.text) {
      
      pptSlide.addText(slide.title.text, {
        x: pxToIn(slide.title.x),
        y: pxToIn(slide.title.y+ 0.25),
        w: pxToIn(slide.title.w+20 || 500),
        h: pxToIn(slide.title.h || 50),
        fontSize: 18,
        bold: true,
        color: "000000",
        backgroundColor: "transparent",
        align: "left",
      });
    }

    if (slide.text && Array.isArray(slide.text)) {
      for (const t of slide.text) {
        if (!t.text) continue;
        pptSlide.addText(t.text, {
          x: pxToIn(t.x),
          y: pxToIn(t.y),
          w: pxToIn(t.w),
          h: pxToIn(t.h),
          fontSize: 14,
          color: "000000",
          lineSpacing: 20,
          backgroundColor: "transparent",
          align: "left",
        });
      }
    }
  }
  if (window.innerWidth < 769) {
  const rawBlob = await pptx.write("blob");
  const pptxBlob = new Blob([rawBlob], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  });

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  if (isIOS) {
    // iOS-specific workaround
    const reader = new FileReader();
    reader.onloadend = function () {
      const a = document.createElement("a");
      a.href = reader.result;
      a.download = "presentation.pptx";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    reader.readAsDataURL(pptxBlob);
  } else {
    const url = URL.createObjectURL(pptxBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "presentation.pptx";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
} else {
    await pptx.writeFile({ fileName: "presentation.pptx" });
  }
}

export async function loadSlidesAndGenerate(slideData) {
  const slideScalers = document.querySelectorAll("#main-slides .editor-slide-scaler");
  if (!slideData || !Array.isArray(slideData)) {
    console.warn("slideData is missing or not an array");
    return;
  }
  if (slideScalers.length !== slideData.length) return;

  try {
    await Promise.all(
      [...slideScalers].map(async (div, i) => {
        if (!slideData[i]) return;
        const style = window.getComputedStyle(div);
        const bgImage = style.backgroundImage;
        const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
        if (match && match[1]) {
          let url = match[1];
          try {
            slideData[i].background = await convertImageToBase64(url);
          } catch (err) {
            console.warn(`Background conversion failed: ${url}`, err);
            slideData[i].background = url;
          }
          const contentImage = div.querySelector(".content-image");
          if (contentImage) {
            slideData[i].imageClasses = Array.from(contentImage.classList);
          }
        }
      })
    );
    

    for (const slide of slideData) {
      if (slide.image?.src) {
        try {
          slide.image.src = await convertImageToBase64(slide.image.src);
        } catch (err) {
          console.warn(`Image conversion failed: ${slide.image.src}`, err);
          slide.image.src = null;
        }
      }
    }

    await generatePptxFromSlides(slideData);
  } catch (error) {
    console.error("Error generating PPTX:", error);
  } finally {
    loader.classList.add("hidden");
  }
}


export async function takeFirstSlideScreenshot() {
  const firstSlide = document.querySelector("#main-slides .editor-slide-scaler");
  if (!firstSlide) {
    console.warn("First slide not found");
    return null;
  }

  const canvas = await html2canvas(firstSlide, {
    backgroundColor: true,
    useCORS: true,
    scale: 2,
  });

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, "image/png", 0.95);
  });
}
