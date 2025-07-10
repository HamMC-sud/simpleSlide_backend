import { CreateCropperImage } from './cropping.js';
import { initThumbnails } from './main.js';
import { loadSlidesAndGenerate, takeFirstSlideScreenshot } from './pptxgenjs.js';
import { initTemplateOne, initTemplateTwo, initJson } from './templates.js';
const baseWidth = 1510;
const baseHeight = 849;
const getDownloadModalBtn = document.querySelector(".download")
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');
let slidesData = []
const succesAllert = document.querySelector(".saved-alert")
const saveSlide = document.querySelector(".action.save")
export async function getPresentation(token) {
  try {
    const response = await fetch(`https://testslide.ru/redactor/presentation.php?action=getPresentation&token=${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
    });

    if (!response.ok) {
      throw new Error(`request error: ${response.status}`);
    }
    const data = await response.json();
    
    slidesData = [...data.slides];
    
    initThumbnails(slidesData);
    const presentationTitle = document.querySelector(".current-slide")
    presentationTitle.textContent = data.title

    if (data.type === 'saved') {
      initJson(slidesData);
    } else {
      if (data.slag === 'templateOne') {
        initTemplateOne(slidesData);
        saveSlidesToLocalStorage()
      } else if (data.slag === 'templateTwo') {
        initTemplateTwo(slidesData);
        saveSlidesToLocalStorage()
      }
    }
    updateScale()
    initDragAndDrop(".draggable", ".editor-slide-inner");
    renderThumbnails();
    CreateCropperImage();    
    
    saveSlidesToLocalStorage()
    const present = JSON.parse(localStorage.getItem('slidesData'));
    localStorage.setItem('steps', JSON.stringify({
      past: [],
      present: present,
      future: []
    }));
    return data;
  } catch (error) {
    console.error('error on getting slides:', error);
    return null;
  }
}

// Функция для загрузки фото на сервер
// @param {File} photo - Файл изображения, который нужно загрузить
// @param {string} token - Токен для авторизации
// @param {number} slide_id - ID слайда, к которому относится изображение
// @param {string} currentImageUrl - Текущий URL изображения, если оно уже существует
// @param {string} currentImageUrl если slide = landscape нужно передавать bg_Image.src
// @returns {Promise<string|null>} - Возвращает новый URL изображения или null в случае ошибки
export async function uploadPhoto(photo, token, slide_id, currentImageUrl) {
  const formData = new FormData();
  formData.append('image', photo);
  formData.append('token', token);
  formData.append('slide_id', slide_id);
  formData.append('current_url', currentImageUrl);
  formData.append('action', 'uploadPhoto');

  try {
    const response = await fetch('https://testslide.ru/redactor/presentation.php', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || 'Ошибка загрузки изображения');
    }
    return result.image_url;
  } catch (error) {
    console.error('Ошибка при загрузке фото:', error);
    return null;
  }
}

export async function savePresentation(slidesData, token) {  
  const screenshotBlob = await takeFirstSlideScreenshot();
  
  if (!screenshotBlob) {
    console.warn("Screenshot is missing, aborting save.");
    return;
  }
  
  const formData = new FormData(); 
  formData.append("action", "savePresentation");
  formData.append("token", token);
  formData.append("data", JSON.stringify(slidesData));
  formData.append("file", screenshotBlob, token + ".png");

  try {
    const response = await fetch("https://testslide.ru/redactor/presentation.php", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
  } catch (error) {
    console.error("Ошибка при отправке:", error);
  }
}

export function updateScale() {
  const slides = document.querySelectorAll('.editor-slide');

  slides.forEach(slide => {
    const scaler = slide?.querySelector('.editor-slide-scaler');
    const inner = slide?.querySelector('.editor-slide-inner');
    const availableWidth = scaler?.clientWidth;
    const availableHeight = scaler.clientHeight;
    const scaleX = availableWidth / baseWidth;
    const scaleY = availableHeight / baseHeight;
    const scale = Math.min(scaleX, scaleY);
    inner.style.setProperty('--scale', scale);
  });
  attachEditableListeners();
}

export function getPresAuthorText(slide) {
  if (Array.isArray(slide.author_pres)) {
    return slide.author_pres?.[0]?.value || '';
  } else if (slide.author_pres?.author) {
    return slide.author_pres.author?.[0]?.value || '';
  }
  return '';
}

export function renderAuthorHTML(authorArray) {
  return (authorArray || []).map(item => {
    if (item.type === "link") {
      return `<a href="${item.url}" contenteditable="false" target="_target">${item.value}</a>`;
    }
    return item.value;
  }).join(' ');
}

export function initDragAndDrop(elementsSelector, containerSelector) {
  const containers = document.querySelectorAll(containerSelector);
  
  containers.forEach(container => {
    if (!container) return;

    let draggedEl = null;
    let offsetX = 0;
    let offsetY = 0;

    const paddingThreshold = 10;

    function getScale(element) {
      const inner = element.closest('.editor-slide-inner');
      if (!inner) return 1;

      const scale = parseFloat(getComputedStyle(inner).getPropertyValue('--scale'));
      return isNaN(scale) ? 1 : scale;
    }

    function isInBorderZone(e) {
      const rect = e.target.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      return (
        offsetX < paddingThreshold ||
        offsetX > rect.width - paddingThreshold ||
        offsetY < paddingThreshold ||
        offsetY > rect.height - paddingThreshold
      );
    }

    function onMouseDown(e) {
      const target = e.target.closest(elementsSelector);
      if (!target || !isInBorderZone(e)) return;

      e.target.style.cursor = "grab";
      
      if (target.isContentEditable) {
        target.setAttribute("data-was-editable", "true");
        target.contentEditable = true;
      }

      draggedEl = target;

      const rect = draggedEl.getBoundingClientRect();
      const scale = getScale(draggedEl);

      offsetX = (e.clientX - rect.left) / scale;
      offsetY = (e.clientY - rect.top) / scale;

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);

      const isDesktop = window.innerWidth > 768;
      if (isDesktop) {
        e.preventDefault();
      }
    }

    function onMouseMove(e) {
      if (!draggedEl) return;

      const scale = getScale(draggedEl);
      const containerRect = container.getBoundingClientRect();

      let newLeft = (e.clientX - containerRect.left) / scale - offsetX;
      let newTop = (e.clientY - containerRect.top) / scale - offsetY;
      const maxLeft = (container.clientWidth / scale) - draggedEl.offsetWidth;
      const maxTop = (container.clientHeight / scale) - draggedEl.offsetHeight;

      newLeft = Math.min(Math.max(0, newLeft), maxLeft);
      newTop = Math.min(Math.max(0, newTop), maxTop);

      draggedEl.style.left = `${newLeft}px`;
      draggedEl.style.top = `${newTop}px`;
    }


    function onMouseUp(e) {
      if (draggedEl) {
        if (draggedEl.getAttribute("data-was-editable") === "true") {
          draggedEl.contentEditable = true;
          draggedEl.removeAttribute("data-was-editable");
        }
        draggedEl.style.cursor = "default"; 
        draggedEl = null;
      }
      e.target.style.cursor = "text";

      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      e.preventDefault();
      saveSlidesToLocalStorage()
      saveStep();
    }

    container.addEventListener("mousedown", onMouseDown);
  });
}


// landscape: 16:9
// portrait: 9:16
// classic: 4:3
// no-image
export const templateOneParams = {
  title_slide: {
    // Параметры титульного слайда
    default: {
      positions: {
        title: { x: 100, y: 100 },
        text: { x: 100, y: 280 },
        author_slide: { x: 100, y: 600 },
        image: { x: 850, y: 60 },

      },
      styles: {
        title: { width: 500, font_size: 28 },
        text: { width: 700, font_size: 20 },
        author_slide: { width: 400, font_size: 20 }, // updated
        image: { height: 600, width: 600 },
      },
    },
  },
  landscape: {
    // Параметры для всех видов отоброжений 16 на 9
    threeTexts: {
      positions: {
        title: { x: 100, y: 50 },
        textOne: { x: 100, y: 170 },
        textTwo: { x: 560, y: 170 },
        textThree: { x: 1060, y: 170 },
        image: { x: 850, y: 60 },
        author_slide: { x: 100, y: 500 },
      },
      styles: {
        title: { width: 500, font_size: 28 },
        text: { width: 300, font_size: 20 },
        image: { height: 600, width: 600 },
        author_slide: { width: 420, font_size: 20 }, 
      },
    },
    oneTextLeft: {
      positions: {
        title: { x: 100, y: 100 },
        textOne: { x: 100, y: 250 },
        image: { x: 850, y: 60 },
        author_slide: { x: 100, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 28 },
        text: { width: 700, font_size: 20 },
        image: { height: 600, width: 600 },
        author_slide: { width: 420, font_size: 20 },
      },
    },
    oneTextBottom: {
      positions: {
        title: { x: 100, y: 450 },
        textOne: { x: 100, y: 550 },
        image: { x: 850, y: 60 },
        author_slide: { x: 100, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        text: { width: 700, font_size: 20 },
        image: { height: 600, width: 600 },
        author_slide: { width: 420, font_size: 20 },
      },
    },
  },
  portrait: {
    // Параметры для всех видов отоброжений 9 на 16
    threeTexts: {
      positions: {
        title: { x: 100, y: 130 },
        textOne: { x: 100, y: 250 },
        textTwo: { x: 100, y: 350 },
        textThree: { x: 100, y: 450 },
        image: { x: 1060, y: 50 },
        author_slide: { x: 100, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        text: { width: 700, font_size: 20 },
        image: { width: 420, height: 747 },
        author_slide: { width: 420, font_size: 20 },
      },
    },
    twoTexts: {
      positions: {
        title: { x: 565, y: 130 },
        textOne: { x: 565, y: 250 },
        textTwo: { x: 565, y: 450 },
        image: { x: 60, y: 50 },
        author_slide: { x: 1065, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        text: { width: 700, font_size: 20 },
        image: { width: 420, height: 750 },
        author_slide: { width: 420, font_size: 20 }, 
      },
    },
  },
  classic: {
    twoTextsLeft: {
      positions: {
        title: { x: 100, y: 130 },
        textOne: { x: 100, y: 250 },
        textTwo: { x: 100, y: 450 },
        image: { x: 869, y: 63 },
        author_slide: { x: 100, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        text: { width: 700, font_size: 20 },
        image: { width: 585, height: 750 },
        author_slide: { width: 420, font_size: 20 },
      },
    },
    twoTextsRight: {
      positions: {
        title: { x: 700, y: 130 },
        textOne: { x: 700, y: 250 },
        textTwo: { x: 700, y: 450 },
        image: { x: 55, y: 63 },
        author_slide: { x: 1060, y: 700 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        text: { width: 700, font_size: 20 },
        image: { width: 585, height: 750 },
        author_slide: { width: 420, font_size: 20 },
      },
    },
  },
  only_text: {
    oneCenter: {
      positions: {
        title: { x: 200, y: 230 },
        textOne: { x: 200, y: 350 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        textOne: { width: 1200, font_size: 20 },
      },
    },
    oneLeft: {
      positions: {
        title: { x: 100, y: 130 },
        textOne: { x: 100, y: 250 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        textOne: { width: 900, font_size: 20 },
      },
    },
    oneRight: {
      positions: {
        title: { x: 500, y: 130 },
        textOne: { x: 500, y: 250 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        textOne: { width: 900, font_size: 20 },
      },
    },
    twoColumns: {
      positions: {
        title: { x: 175, y: 50 },
        textOne: { x: 175, y: 250 },
        textTwo: { x: 175, y: 450 },
        image: { x: 55, y: 63 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        textOne: { width: 1200, font_size: 20 },
        textTwo: { width: 1200, font_size: 20 },
        image: { width: 585, height: 750 },
      },
    },
    twoFlex: {
      positions: {
        title: { x: 175, y: 50 },
        textOne: { x: 175, y: 200 },
        textTwo: { x: 825, y: 200 },
        image: { x: 55, y: 63 },
      },
      styles: {
        title: { width: 500, font_size: 32 },
        textOne: { width: 500, font_size: 20 },
        textTwo: { width: 500, font_size: 20 },
        image: { width: 585, height: 750 },
      },
    },
    threeColumns: {
      positions: {
        title: { x: 175, y: 50 },
        textOne: { x: 175, y: 200 },
        textTwo: { x: 175, y: 400 },
        textThree: { x: 175, y: 600 },
      },
      styles: {
        title: { width: 600, font_size: 32 },
        textOne: { width: 800, font_size: 20 },
        textTwo: { width: 800, font_size: 20 },
        textThree: { width: 800, font_size: 20 },
      },
    },
    threeChaotic: {
      positions: {
        title: { x: 150, y: 50 },
        textOne: { x: 150, y: 200 },
        textTwo: { x: 150, y: 500 },
        textThree: { x: 900, y: 500 },
      },
      styles: {
        title: { width: 600, font_size: 32 },
        textOne: { width: 1100, font_size: 20 },
        textTwo: { width: 500, font_size: 20 },
        textThree: { width: 500, font_size: 20 },
      },
    },
    threeFlex: {
      positions: {
        title: { x: 50, y: 100 },
        textOne: { x: 50, y: 250 },
        textTwo: { x: 550, y: 250 },
        textThree: { x: 1050, y: 250 },
      },
      styles: {
        title: { width: 600, font_size: 32 },
        textOne: { width: 400, font_size: 20 },
        textTwo: { width: 400, font_size: 20 },
        textThree: { width: 400, font_size: 20 },
      },
    },
  },
  thanks_slide: {
    thanksSlide: {
      positions: {
        title: { x: 150, y: 400 },
        textOne: { x: 150, y: 200 },
      },
      styles: {
        title: { width: 600, font_size: 48 },
        textOne: { width: 1100, font_size: 20 },
      },
    },
  },
};



export function editText(holderId, blockData, tools = { paragraph: Paragraph }, inline = true) {
  const el = document.querySelector(`#${holderId}`);
  if (el.dataset.editorInitialized === 'true') return;

  el.innerHTML = '';
  el.classList.add('editing');

  const editor = new EditorJS({
    holder: holderId,
    tools,
    data: { blocks: blockData },
    inlineToolbar: false,
    onReady: () => {
      el.dataset.editorInitialized = 'true';

      const handleClickOutside = (event) => {
        if (!el.contains(event.target)) {
          editor.save().then((outputData) => {
            const html = outputData.blocks.map(block => block.data.text).join('<br>');
            el.innerHTML = html;

            el.classList.remove('editing');
            el.dataset.editorInitialized = 'false';

            document.removeEventListener('mousedown', handleClickOutside);
          }).catch((err) => {
            console.error('Save failed', err);
            el.classList.remove('editing');
            el.dataset.editorInitialized = 'false'; 
            document.removeEventListener('mousedown', handleClickOutside);
          });
        }
      };

      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 0);
    }
  });

}
function normalizeTextArray(textField) {
  if (Array.isArray(textField)) return textField;
  if (typeof textField === 'object' && textField !== null) {
    return Object.keys(textField)
    .sort((a, b) => a - b)
    .map(key => textField[key]);
  }
  return [];
}

export function extractSlideData(slide, index) {
  const parent = slide.querySelector('.editor-slide-inner');
  const parentRect = parent.getBoundingClientRect();
  const scale = parseFloat(getComputedStyle(parent).getPropertyValue('--scale')) || 1;
  const titleEl = slide.querySelector('.slide-title');
  const rect = titleEl.getBoundingClientRect();
  const scaler = slide.querySelector('.editor-slide-scaler');
  let font_size = window.getComputedStyle(titleEl).fontSize
  let title = {
    text: titleEl.textContent.trim(),
    x: Math.round((rect.left - parentRect.left) / scale),
    y: Math.round((rect.top - parentRect.top) / scale),
    w: rect.width / scale,
    h: rect.height / scale,
    font_size
  };

  const slideText = slide.querySelectorAll('.slide-text');
  const text = Array.from(slideText)
    .map(el => {
      const rect = el.getBoundingClientRect();
      const x = (rect.left - parentRect.left) / scale;
      const y = (rect.top - parentRect.top) / scale;
      const w = rect.width / scale;
      const h = rect.height / scale;
      const font_size = window.getComputedStyle(el).fontSize  

      return {
        text: el.innerText.trim(),
        x: Math.round(x),
        y: Math.round(y),
        w: Math.round(w),
        h: Math.round(h),
        font_size
      };
    })
    .filter(t => t.text);
    const imageEl = slide.querySelector('.content-image');
    const authorEl = slide.querySelector('.slide-text-author');
    let author_slide = '';
    if (authorEl) {
      const authorRect = authorEl.getBoundingClientRect();
      const font_size = window.getComputedStyle(authorEl).fontSize;
    
      const author_parts = [];
      const children = Array.from(authorEl.childNodes);
    
      children.forEach(node => {
        const value = node.textContent.trim();
        if (!value) return;
    
        if (node.tagName && node.tagName.toLowerCase() === 'a') {
          author_parts.push({
            type: 'link',
            value,
            url: node.getAttribute('href') || ''
          });
        } else {
          author_parts.push({
            type: 'text',
            value
          });
        }
      });
    
      author_slide = {
        x: Math.round((authorRect.left - parentRect.left) / scale),
        y: Math.round((authorRect.top - parentRect.top) / scale),
        w: Math.round(authorRect.width / scale),
        h: Math.round(authorRect.height / scale),
        author: author_parts,
        font_size
      };
    }
    
  const authorpres_author = slide.querySelector('.slide-text-pres_author');
  let author_pres= '';
  if (authorpres_author) {
    const authorRect = authorpres_author.getBoundingClientRect();
    const font_size = window.getComputedStyle(authorpres_author).fontSize;

    const children = Array.from(authorpres_author.childNodes);
    const author_parts = children.map((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const value = node.textContent.trim();
        return value ? { type: 'text', value } : null;
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === 'a') {
        return {
          type: 'link',
          value: node.textContent.trim(),
          url: node.getAttribute('href') || '',
        };
      }
      return null;
    }).filter(Boolean);

    author_pres = {
      x: Math.round((authorRect.left - parentRect.left) / scale),
      y: Math.round((authorRect.top - parentRect.top) / scale),
      w: Math.round(authorRect.width / scale),
      h: Math.round(authorRect.height / scale),
      author: author_parts,
      font_size
    };
}

  const innerSlide = slide.querySelector('.editor-slide-inner');
  let image_slide = '';
  let bg_slide = '';
  let img_wrapper = {}
  let newClassName = ''
  const imageRect = scaler.getBoundingClientRect();

  if (imageEl && scaler) {
    const classList = Array.from(imageEl.classList);
    if(imageEl.classList.contains("landscape")){
      const imageRect = scaler.getBoundingClientRect();
      const bg = getComputedStyle(scaler).backgroundImage;
      const match = bg.match(/url\(["']?(.*?)["']?\)/);
      const src = match?.[1] || '';  
      bg_slide = {
        src,
        x: Math.round((imageRect.left - parentRect.left) / scale),
        y: Math.round((imageRect.top - parentRect.top) / scale),
        w: Math.round(imageRect.width / scale),
        h: Math.round(imageRect.height / scale),
      };
  }else{
    const imageWrapper = slide.querySelector(".image-wrapper")
      const wrapper = imageWrapper.getBoundingClientRect()
      newClassName = imageWrapper.classList[1]
      const scaler = slide.querySelector('.editor-slide-scaler');
      const bgImage = getComputedStyle(scaler).backgroundImage;
      const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
      
        if (match && match[1]) {
          
          let src = match[1];    
          bg_slide = {
            src,
            x: Math.round((imageRect.left - parentRect.left) / scale),
            y: Math.round((imageRect.top - parentRect.top) / scale),
            w: Math.round(imageRect.width / scale),
            h: Math.round(imageRect.height / scale),
          };
          img_wrapper = {
            x: Math.round((wrapper.left - parentRect.left) / scale),
            y: Math.round((wrapper.top - parentRect.top) / scale),
            w: Math.round(wrapper.width / scale),
            h: Math.round(wrapper.height / scale),
            attr:newClassName
          }
        }   
    }
  }else{
    
    const scaler = slide.querySelector('.editor-slide-scaler');
    const bgImage = getComputedStyle(scaler).backgroundImage;
    const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
    
      if (match && match[1]) {
        
        let src = match[1];
        bg_slide = {
          src,
          x: Math.round((imageRect.left - parentRect.left) / scale),
          y: Math.round((imageRect.top - parentRect.top) / scale),
          w: Math.round(imageRect.width / scale),
          h: Math.round(imageRect.height / scale),
        };
      } 
    
  }
  let scaleofImage = null
  function getTransformValues(el) {
      const style = window.getComputedStyle(el);
      const transform = style.transform || 'none';
      const matrix = new DOMMatrixReadOnly(transform);
      scaleofImage = Math.hypot(matrix.a, matrix.b);
    
      const parent = el.parentElement;
      const elRect = el.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();
    
      const x = (elRect.left - parentRect.left) / scale;
      const y = (elRect.top - parentRect.top) / scale;
      return {
        scaleofImage,
        x,
        y,
      };
    }
  
  if (imageEl) {
    let newClassName = ''
    const imageRect = imageEl.getBoundingClientRect();
    const {scaleofImage ,x,y,} =  getTransformValues(imageEl)
    
    if(parent.classList.contains("landscape")){
      newClassName =  imageEl.classList[2]
    }
    image_slide = {
      scaleofImage ,
      src: imageEl.src || '',
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(imageRect.width / scale)/scaleofImage,
      h: Math.round(imageRect.height / scale)/scaleofImage,
      attr:newClassName || ''
    };
  }
  return {
    id: index,
    title,
    text: normalizeTextArray(text),
    author_slide: author_slide ? author_slide : '',
    author_pres: author_pres ? author_pres : '',
    img_wrapper,
    image: image_slide || '',
    bg_Image:bg_slide  || '',
    style: innerSlide?.classList[1] || 'default',
  };
}
let slideDataArray = []
export function saveSlidesToLocalStorage() {
  const updatedSlides = Array.from(document.querySelectorAll('#main-slides .editor-slide'));

  updatedSlides.forEach((slide, i) => {
    slide.dataset.index = i;
    slide.id = `slide-${i}`;
  });

   slideDataArray = updatedSlides.map((slide, index) => {
     const slideData = extractSlideData(slide, index);
     slideData.text = normalizeTextArray(slideData.text);


    return slideData;
  });

  localStorage.setItem('slidesData', JSON.stringify(slideDataArray));
}
getDownloadModalBtn.addEventListener("click", () => {
  loader.classList.remove("hidden")
  saveSlidesToLocalStorage()
  loadSlidesAndGenerate(slideDataArray)
  const currentData = JSON.parse(localStorage.getItem('slidesData')) 
  savePresentation(currentData , token)
})

export function renderThumbnails() {
  const slideWrapper = document.getElementById('main-slides');
  const slides = slideWrapper.querySelectorAll('.editor-slide');
  const thumbnailWrapper = document.getElementById('slide-thumbnails');

  if (!slides.length) return;
  
  thumbnailWrapper.innerHTML = '';

  slides.forEach((slide, index) => {
    const clone = slide.cloneNode(true);
    const editableElements = clone.querySelectorAll('.editable');
    editableElements.forEach(el => el.removeAttribute('id'));

    const slideThumbnail = document.createElement('div');
    slideThumbnail.dataset.index = index;
    slideThumbnail.className = 'slide-thumbnail';
    slideThumbnail.innerHTML = `
      <div class="thumbnail-actions">
        <div class="thumbnail-id">${index + 1}</div>
        <div class="thumbnail-drag">
        </div>
      </div>
      <div id="thumbnail${index + 1}" class="thumbnail">
        <div class="slide-thumbnail-overlay"></div>
        <div class="actions-btn-wrapper"><span>...</span></div>
      </div>
    `;

    const thumbnailContainer = slideThumbnail.querySelector(`#thumbnail${index + 1}`);
    if (thumbnailContainer) {
      thumbnailContainer.appendChild(clone);
    } else {
      console.warn(`Не найден контейнер thumbnail${index + 1}`);
    }

    thumbnailWrapper.appendChild(slideThumbnail);

    const btnsHolder = document.querySelector('.btns-holder');
    const btnsWrapper = slideThumbnail.querySelector('.actions-btn-wrapper');

    btnsWrapper.addEventListener('click', (e) => {
      e.stopPropagation();
      btnsHolder.classList.toggle('hidden');
      btnsHolder.style.left = `${e.clientX - 35}px`;
      btnsHolder.style.top = e.clientY < 715 ? `${e.clientY + 25}px` : `${e.clientY - 140}px`;

      const deleteBtn = btnsHolder.querySelector('.delete');
      const duplicateBtn = btnsHolder.querySelector('.doublication');

      if (!deleteBtn || !duplicateBtn) return;

      deleteBtn.onclick = () => {
        const thumbnail = btnsWrapper.closest('.slide-thumbnail');
        if (!thumbnail) return;

        const indexToDelete = Number(thumbnail.dataset.index);
        const slides = Array.from(document.querySelectorAll('#main-slides .editor-slide'));
        const slideToRemove = slides[indexToDelete];
        if (!slideToRemove) return;

        slideToRemove.remove();
        renderThumbnails();
        updateScale()
        btnsHolder.classList.add('hidden');
      };

      duplicateBtn.onclick = () => {
        const thumbnail = btnsWrapper.closest('.slide-thumbnail');
        if (!thumbnail) return;
      
        const indexToDuplicate = Number(thumbnail.dataset.index);
        const slides = Array.from(document.querySelectorAll('#main-slides .editor-slide'));
        const slideToDuplicate = slides[indexToDuplicate];
        if (!slideToDuplicate) return;
      
        const newSlide = document.createElement('div');
        newSlide.className = 'editor-slide';
        newSlide.innerHTML = slideToDuplicate.innerHTML;
      
        slideToDuplicate.after(newSlide);
      
        const updatedSlides = Array.from(document.querySelectorAll('#main-slides .editor-slide'));
      
        updatedSlides.forEach((slide, i) => {
          slide.dataset.index = i;
          slide.id = `slide-${i}`;
        });
      
        renderThumbnails();
        updateScale();
        btnsHolder.classList.add('hidden');
        CreateCropperImage();
      };      
    });
    updateScale();
  });

  thumbnailWrapper.querySelectorAll('.slide-thumbnail').forEach(thumbnail => {
      thumbnail.addEventListener('click', () => {
        const targetIndex = thumbnail.dataset.index;
        const targetSlide = document.querySelector(`.editor-slide[data-index="${targetIndex}"]:not(.slide-thumbnail .editor-slide)`);
        if (targetSlide) {
          targetSlide.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          console.warn(`Слайд с id slide-${targetIndex} не найден`);
        }
      });
    });
}
export function checkSteps(){
  const undoBtn = document.querySelector(".step-back");
  const undoFwd = document.querySelector(".step-forward");
  let steps =JSON.parse(localStorage.getItem('steps')) 

  if(undoBtn && undoFwd){
    if(steps.past.length === 0){ 
      undoBtn.style.color = "grey"
      undoBtn.style.cursor = "not-allowed"
    }else{
      undoBtn.style.color = "black"
      undoBtn.style.cursor = "pointer"
    }
    if(steps.future.length === 0){
      undoFwd.style.color = "grey"
      undoFwd.style.cursor = "not-allowed"
    }else{
      undoFwd.style.color = "black"
      undoFwd.style.cursor = "pointer"
    }
  }
}

export function saveStep() {
  const currentState = JSON.parse(localStorage.getItem('slidesData'));
  if (!currentState) return;
  const steps = JSON.parse(localStorage.getItem('steps'))

  if (steps.present) {
    steps.past.push(steps.present);
    saveSlide.style.display = "flex"
    if (steps.past.length > 5) {
      steps.past.shift(); // храним только 2 шага
    }
  }

  steps.present = currentState;
  steps.future = [];

  localStorage.setItem('steps', JSON.stringify(steps));
  checkSteps()
}

export function undoStep() {
  
  const steps = JSON.parse(localStorage.getItem('steps'));
  if (!steps || steps.past.length === 0) return;

  steps.future.unshift(steps.present);
  if (steps.future.length > 5) steps.future.pop();

  steps.present = steps.past.pop();

  localStorage.setItem('steps', JSON.stringify(steps));
  

requestAnimationFrame(() => {
  initJson(steps.present);
  updateScale();
  renderThumbnails();
  CreateCropperImage();
  saveSlidesToLocalStorage();
  initDragAndDrop(".draggable", ".editor-slide-inner");
  checkSteps();
  });
  return steps.present;
}

export function redoStep() {
  const steps = JSON.parse(localStorage.getItem('steps'));
  if (!steps || steps.future.length === 0) return;

  steps.past.push(steps.present);
  if (steps.past.length > 5) steps.past.shift();

  steps.present = steps.future.shift();

  localStorage.setItem('steps', JSON.stringify(steps));
  requestAnimationFrame(() => {
  initJson(steps.present);
  updateScale();
  renderThumbnails();
  initDragAndDrop(".draggable", ".editor-slide-inner");
  saveSlidesToLocalStorage();
  CreateCropperImage();
  checkSteps();
  });
  return steps.present;
}

export function attachEditableListeners() {
  const editableElements = document.querySelectorAll('.editable');

  editableElements.forEach(el => {
    if (el.dataset.listenerAttached !== 'true') {
      el.addEventListener('blur', () => {
        saveSlidesToLocalStorage()
        saveStep();
      });
      el.dataset.listenerAttached = 'true';
    }
  });
}

document.addEventListener("DOMContentLoaded",async () => {
    const sliderTypes = document.querySelector(".design-body-types");
    const arrOfSlides = ['image/showSlide/FirstSlide.jpg', 'image/showSlide/SecondSlide.jpg'];
    const arrOfTemplate = [initTemplateOne, initTemplateTwo];
    const loader = document.getElementById("loader");
    
    arrOfSlides.forEach((src, i) => {
      const sliderItem = document.createElement("div");
      sliderItem.classList.add("design-img-holder");
      
      const sliderItemImage = document.createElement("img");
      sliderItemImage.src = src;
      sliderItemImage.alt = `Design Image ${i + 1}`;
      sliderItem.appendChild(sliderItemImage);
      sliderItem.addEventListener("click", () => {
      loader.classList.remove("hidden")
      const localData = JSON.parse(localStorage.getItem('slidesData') || '{}');
      arrOfTemplate[i](localData);
      saveSlidesToLocalStorage()
      let newlocal = JSON.parse(localStorage.getItem("slidesData"))
      initJson(newlocal)
      designModalInner.classList.add("designhidden");
      setTimeout(() => {
        designModal.classList.add("hidden");
      }, 300);

      window.addEventListener('resize', updateScale);
      renderThumbnails();
      CreateCropperImage()
      initDragAndDrop(".draggable", ".editor-slide-inner")
      updateScale();
      setTimeout(() => {
        loader.classList.add("hidden")
      }, 500);
    });
  
    sliderTypes.appendChild(sliderItem);
  });

  window.addEventListener('resize', updateScale);
  renderThumbnails();
  updateScale();
  
  
  const designBtn = document.querySelector(".action.design");
  const designModal = document.querySelector(".design-modal");
  const designModalInner = document.querySelector(".design-modal-content-holder");
  const closeDesignBtn = document.querySelector("#design-closing-btn");
  
  designModal.addEventListener("click", (e) => {
    if (e.target == designModal) {
      designModalInner.classList.add("designhidden");
      setTimeout(() => {
        designModal.classList.add("hidden");
      }, 300);
    }
  });
  
  
  designBtn?.addEventListener("click", () => {
    designModal.classList.remove("hidden");
    void designModalInner.offsetWidth;
    designModalInner.classList.remove("designhidden");
  });
  
  closeDesignBtn?.addEventListener("click", () => {
    designModalInner.classList.add("designhidden");
    setTimeout(() => {
      designModal.classList.add("hidden");
    }, 300);
  });
  if (/iP(ad|hone|od)/.test(navigator.userAgent) && window.visualViewport) {
    const actions = document.querySelector('.actions-holder');
    let keyboardOpen = false;
    let scrollYBeforeKeyboard = 0;
    let debounceTimeout;
  
    const fixIosKeyboard = () => {
      clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        const bottomOffset = window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop;
  
        if (bottomOffset > 150) {
          if (!keyboardOpen) {
            scrollYBeforeKeyboard = window.scrollY;
          }
          keyboardOpen = true;
          actions.style.position = 'absolute';
          actions.style.bottom = `${bottomOffset}px`;
        } else {
          actions.style.position = 'fixed';
          actions.style.bottom = '0';
        }
      }, 50);
    };
  
    const resetLayout = () => {
      if (keyboardOpen) {
        setTimeout(() => {
          // ✅ Safari fix: force repaint so scrollTo works
          document.body.style.transform = 'translateY(0px)';
          setTimeout(() => {
            window.scrollTo(0, scrollYBeforeKeyboard);
            actions.style.position = 'fixed';
            actions.style.bottom = '0';
            keyboardOpen = false;
            document.body.style.transform = ''; // clean up
          }, 0);
        }, 300);
      }
    };
  
    window.visualViewport.addEventListener('resize', fixIosKeyboard);
    window.visualViewport.addEventListener('scroll', fixIosKeyboard);
  
    document.addEventListener('focusin', () => {
      scrollYBeforeKeyboard = window.scrollY;
    });
  
    document.addEventListener('focusout', resetLayout);
  
    document.addEventListener('touchstart', () => {
      if (keyboardOpen) {
        resetLayout();
      }
    });
  }
  
  
  const undoBtn = document.querySelector(".step-back");
  const undoFwd = document.querySelector(".step-forward");
  undoBtn.addEventListener("click", () => {
    undoStep();
  });
  undoFwd.addEventListener("click", () => {
    redoStep();
  });

  document.addEventListener('mouseup', function (e) {
    if (e.target.closest('.slide-thumbnail')) {
      return;
    }
    renderThumbnails();
    updateScale();
  });
  saveSlide.addEventListener('click' , ()=>{
    loader.classList.remove("hidden");
    saveSlidesToLocalStorage()
    const currentData = JSON.parse(localStorage.getItem('slidesData')) 
    savePresentation(currentData , token)
    saveSlide.style.display = "none"
    loader.classList.add("hidden");
      succesAllert.classList.remove("hidden")
    setTimeout(() => {
      succesAllert.classList.add("hidden")
    }, 2000);
  })
  updateScale()
});
