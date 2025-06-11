import { templateOneParams } from '../js/utils.js';

// === Utils ===
function pxToIn(px) {
  return px / 110;
}

export function determineLayoutKey(slide) {
  const style = slide.style;

  switch (style) {
    case 'landscape':
      return slide.text?.length === 3
        ? 'threeTexts'
        : Math.random() < 0.5 ? 'oneTextBottom' : 'oneTextLeft';

    case 'portrait':
      if (slide.text?.length === 3) return 'threeTexts';
      if (slide.text?.length === 2) return 'twoTexts';
      return Math.random() < 0.5 ? 'twoTexts' : 'threeTexts';

    case 'classic':
      return Math.random() < 0.5 ? 'twoTextsLeft' : 'twoTextsRight';

    case 'only_text':
      if (slide.text?.length === 3) return 'threeFlex';
      if (slide.text?.length === 2) return 'twoFlex';
      return 'oneLeft';

    case 'thanks_slide':
      return 'thanksSlide';

    case 'title_slide':
    default:
      return 'default';
  }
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
async function generatePptxFromSlides(slidesData) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';

  for (const slide of slidesData) {
    const styleLayouts = templateOneParams[slide.style];
    if (!styleLayouts) continue;

    const layoutKey = determineLayoutKey(slide);
    const layoutParams = styleLayouts[layoutKey];
    if (!layoutParams) continue;

    const pptSlide = pptx.addSlide();
    const { positions, styles } = layoutParams;

    if (slide.title && positions.title) {
      const style = styles.title || {};
      pptSlide.addText(slide.title, {
        x: pxToIn(positions.title.x),
        y: pxToIn(positions.title.y) + 0.25,
        w: pxToIn((style.width || 500) + 100),
        fontSize: (style.font_size ? style.font_size - 9 : 28),
        bold: true,
        color: '000000',
        backgroundColor:"transparent",
      });
    }

    if (slide.author_slide && positions.author_slide) {
      const style = styles.author_slide || {};
      pptSlide.addText(slide.author_slide, {
        x: pxToIn(positions.author_slide.x),
        y: pxToIn(positions.author_slide.y) + 1,
        w: pxToIn(style.width || 500),
        fontSize: (style.font_size ? style.font_size - 10 : 20),
        color: '666666',
        backgroundColor:"transparent",
      });
    }

    if (slide.text) {
      const texts = Array.isArray(slide.text) ? slide.text : [slide.text];

      for (const [key, pos] of Object.entries(positions)) {
        if (key.toLowerCase().startsWith('text')) {
          // Determine index based on key pattern
          let idx = 0;
          if (/One/i.test(key)) idx = 0;
          else if (/Two/i.test(key)) idx = 1;
          else if (/Three/i.test(key)) idx = 2;

          const content = texts[idx];
          if (content) {
            const style = styles[key] || styles.text || {};
            pptSlide.addText(content, {
              x: pxToIn(pos.x),
              y: pxToIn(pos.y) + 1,
              w: pxToIn(style.width || 1000),
              fontSize: style.font_size ? style.font_size - 8 : 20,
              color: '000000',
              lineSpacing: 20,
            });
          }
        }
      }
    }

      if (slide.image && slide.style !== 'landscape' && positions.image) {
        const imageSrc = Array.isArray(slide.image) ? slide.image[0] : slide.image;
        try {
          const imgBase64 = await convertImageToBase64(imageSrc);
          const style = styles.image || {};
          pptSlide.addImage({
            data: imgBase64,
            x: pxToIn(positions.image.x) - 0.25,
            y: pxToIn(positions.image.y),
            w: pxToIn(style.width || 600),
            h: pxToIn(style.height || 600),
            fill: { color: "transparent" }
          });
        } catch (e) {
          console.warn('Image loading failed:', imageSrc, e);
        }
      }
  }

  await pptx.writeFile({ fileName: 'presentation.pptx' });
}

// === Load slides and handle UI ===
async function loadSlidesAndGenerate() {
  const downloadBtn = document.querySelector('.action.download');
  if (downloadBtn) {
    downloadBtn.disabled = true;
  }

  try {
    const response = await fetch('/Db/slides.json', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });

    if (!response.ok) throw new Error('Failed to load slides JSON');

    const data = await response.json();
    const slidesData = data.slides;

    if (!Array.isArray(slidesData)) {
      throw new Error('slides.json does not contain an array "slides"');
    }

    // Convert images to base64 beforehand (cache applies inside)
    for (const slide of slidesData) {
      if (slide.image) {
        const images = Array.isArray(slide.image) ? slide.image : [slide.image];
        const base64Images = [];

        for (const img of images) {
          try {
            const b64 = img.startsWith('data:') ? img : await convertImageToBase64(img);
            base64Images.push(b64);
          } catch (err) {
            console.warn(`Failed to load image: ${img}`, err);
          }
        }

        slide.image = Array.isArray(slide.image) ? base64Images : base64Images[0] || null;
      }
    }
    await generatePptxFromSlides(slidesData);
  } catch (error) {
    console.error('Error generating presentation:', error);
  } finally {
    if (downloadBtn) {
      downloadBtn.disabled = false;
    }
  }
}

// Bind to button click
document.querySelector('.action.download')?.addEventListener('click', loadSlidesAndGenerate);
