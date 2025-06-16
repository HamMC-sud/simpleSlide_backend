import { templateOneParams } from '../js/utils.js';

// === Utils ===
function pxToIn(px) {
  return px / 110;
}


// === Image Caching & Conversion Helpers ===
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
    
        // Draw image with different composite operations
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
      // Ignore and try next strategy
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

  // Try previously successful method first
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

  // Try all methods in order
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

// === PPTX Generation ===

export async function generatePptxFromSlides(slidesData) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";

  for (const slide of slidesData) {
    const pptSlide = pptx.addSlide();

    // Add background if available
    if (slide.background) {
      pptSlide.addImage({
        data: slide.background,
        x: 0,
        y: 0,
        w: "100%",
        h: "100%",
      });
    }

    // Add title

    // Add author if present
    if (slide.author_slide && slide.author_slide.text) {
      pptSlide.addText(slide.author_slide.text, {
        x: pxToIn(slide.author_slide.x),
        y: pxToIn(slide.author_slide.y) + 0.25,
        w: pxToIn(slide.author_slide.w || 300),
        h: pxToIn(slide.author_slide.h || 30),
        fontSize: 10,
        color: "#000000",
        backgroundColor: "transparent",
        align: "left",
      });
    }
    if (slide.image && slide.image.src) {
      try {
        let imgBase64 = slide.image.src.startsWith("data:")
          ? slide.image.src
          : await convertImageToBase64(slide.image.src);
    
        // Apply opacity ONLY if landscape

        if(slide.style !== "landscape"){
          pptSlide.addImage({
            data: imgBase64,
            x: pxToIn(slide.image.x),
            y: pxToIn(slide.image.y),
            w: pxToIn(slide.image.w),
            h: pxToIn(slide.image.h),
            fill: { color: "transparent" },
          });
        }else if (slide.style === "landscape") {
          imgBase64 = await applyImageOpacity(imgBase64, 0.8);
          
          // if(slide.image == ){} 
          
          if(slide.id == 4){
            
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y),
              w: pxToIn(slide.image.w),
              h: "70%",
              fill: { color: "transparent" },
            });
          }
          if(slide.id == 8){
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y),
              w: "70%",
              h: pxToIn(slide.image.h),
              fill: { color: "transparent" },
            });
          }
          if(slide.id == 12){
            pptSlide.addImage({
              data: imgBase64,
              x: pxToIn(slide.image.x),
              y: pxToIn(slide.image.y + 400),
              w: pxToIn(slide.image.w-40),
              h: "53%",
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


    // Add all text blocks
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

    // Add image if exists and style !== landscape

  }

  await pptx.writeFile({ fileName: "presentation.pptx" });
}

// === Load slides and handle UI ===

export async function loadSlidesAndGenerate(slideData) {
  const slideScalers = document.querySelectorAll("#main-slides .editor-slide-scaler");
  if (slideScalers.length !== slideData.length) {
    return;
  }

  try {
    // Convert background images to base64
    await Promise.all(
      [...slideScalers].map(async (div, i) => {
        if (!slideData[i]) return;
        const style = window.getComputedStyle(div);
        const bgImage = style.backgroundImage;
        const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
        if (match && match[1]) {
          let url = match[1];
          if (!url.startsWith("http") && !url.startsWith("data:")) {
            url = `${window.location.origin}/${url.replace(/^\/+/, "")}`;
          }
          try {
            slideData[i].background = await convertImageToBase64(url);
          } catch (err) {
            console.warn(`Failed to convert background image: ${url}`, err);
            slideData[i].background = url; // fallback
          }
        }
      })
    );

    // Convert slide images to base64
    for (const slide of slideData) {
      if (slide.image && slide.image.src) {
        let url = slide.image.src;
        if (!url.startsWith("data:") && !url.startsWith("http")) {
          url = `${window.location.origin}/${url.replace(/^\/+/, "")}`;
        }
        try {
          slide.image.src = await convertImageToBase64(url);
        } catch (err) {
          console.warn(`Failed to convert image: ${url}`, err);
          slide.image.src = null;
        }
      }
    }

    // Generate the PPTX file
    await generatePptxFromSlides(slideData);
  } catch (error) {
    console.error("Error generating presentation:", error);
  } finally {
  }
}