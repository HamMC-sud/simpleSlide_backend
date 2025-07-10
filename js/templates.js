import {templateOneParams, renderAuthorHTML, getPresAuthorText } from "../js/utils.js";

export function initJson(slidesData, type = "saved") {
  const container = document.querySelector('#main-slides');
  container.innerHTML = '';
  let typeEl = null
  slidesData.forEach((slide, index) => {    
    const slideHTML = document.createElement('div');
    slideHTML.classList.add('editor-slide-scaler');
    slideHTML.setAttribute("data-attr",slide.id)

    const inner = document.createElement('div');
    inner.className = `editor-slide-inner ${slide.style}`;
    inner.style.position = "relative"

    // Image
    if (slide.image && (slide.image.src || typeof slide.image === 'string')) {
      const imgWrapper = document.createElement("div")
      imgWrapper.className = `image-wrapper ${slide.img_wrapper.attr} ${slide.style}`
      const img = document.createElement('img');
      img.setAttribute('data-scaled', slide.image.scaleofImage);
      img.className = `content-image ${slide.style} ${slide.image.attr}`;
      img.src = slide.image.src || slide.image;
      inner.appendChild(imgWrapper);
      if (type === 'saved') {
        slide.style !== "landscape"?applyStyles(img, slide.img_wrapper, typeEl = 'image' , slide.image):applyStyles(img, slide.image, typeEl = 'landscape')
      }

      imgWrapper.appendChild(img)
    }

    //background
  
    if (slide.bg_Image) {      
      const bgSrc = typeof slide.bg_Image === 'string' ? slide.bg_Image : slide.bg_Image.src;
      if (bgSrc) {
        slideHTML.style.backgroundImage = `url('${bgSrc}')`;
        slideHTML.style.backgroundSize = 'cover';
        slideHTML.style.backgroundPosition = 'center';
        slideHTML.style.backgroundRepeat = 'no-repeat';
      }
    } else if (slide.background) {
      slideHTML.style.backgroundImage = `url('${slide.background}')`;
      slideHTML.style.backgroundSize = 'cover';
      slideHTML.style.backgroundPosition = 'center';
      slideHTML.style.backgroundRepeat = 'no-repeat';
    }

    // Slide Data Container
    const slideData = document.createElement('div');
    slideData.className = `slide-data ${slide.style}`;
    slideData.style.height = '500px';

    // Title
    if (slide.title) {
      const title = document.createElement('div');
      title.innerText = slide.title.text;
      title.className = `slide-title ${slide.style || ''} editable outFocus draggable`;
      title.contentEditable = 'true';
      if (type === 'saved') {
        applyStyles(title, slide.title ,typeEl = 'title');
      }
      slideData.appendChild(title);
    }

    // Text blocks
    if (Array.isArray(slide.text)) {
      slide.text.forEach((textBlock) => {
        const textDiv = document.createElement('div');
        textDiv.innerText = textBlock.text;
        textDiv.className = `slide-text ${slide.style || ''} editable outFocus draggable`;
        textDiv.contentEditable = 'true';
        if (type === 'saved') {
          applyStyles(textDiv, textBlock , typeEl = 'text');
        }
        
        slideData.appendChild(textDiv);
      });
    }
    //Author - press    
    if( typeof slide.author_pres == "object"){
      const authorBlock = document.createElement('div')
      authorBlock.className = 'slide-text-pres_author editable outFocus draggable ';
      authorBlock.contentEditable = 'true';
      authorBlock.textContent = slide.author_pres.author[0].value
      applyStyles(authorBlock, slide.author_pres , typeEl = 'authorPress');
      slideData.appendChild(authorBlock)
    }
    // Author (slide/image)
    if (slide.author_slide && slide.author_slide.author?.length) {
      const authorBlock = document.createElement('div');
      authorBlock.id = `editable-author-${index}`;
      authorBlock.className = 'slide-text-author editable outFocus draggable';
      authorBlock.contentEditable = 'true';
      
      slide.author_slide.author.forEach(author => {
        if (author.type == 'text') {
          const span = document.createElement('span');
          span.innerText = author.value;
          authorBlock.appendChild(span);
        } else if (author.type === 'link') {
          const a = document.createElement('a');
          a.href = author.url;
          a.innerText = author.value;
          a.target = '_blank';
          authorBlock.appendChild(a);
        }
        authorBlock.appendChild(document.createTextNode(' '));
        if (type === 'saved') {
          applyStyles(authorBlock, slide.author_slide ,typeEl = 'author');
        }
      });
      
      slideData.appendChild(authorBlock);
    }
    
    const slideElement = document.createElement('div');
    slideElement.className = 'editor-slide';
    slideElement.id = (`slide-${index}`);
    slideElement.dataset.index = index;
    
    inner.appendChild(slideData);
    slideHTML.appendChild(inner);
    slideElement.appendChild(slideHTML)
    container.appendChild(slideElement);
  });

  function applyStyles(el, obj , typeEl , image) {        
    if(typeEl == 'image'){      
      if(image.w > image.h){
        
        if ('h' in obj) el.style.height = obj.h + 'px' ;
        el.style.width = "auto"
      }else{
        if ('w' in obj) el.style.width = obj.w + 'px';
        if ('h' in obj) el.style.height = 'auto';
      }
      if ('scaleofImage' in image) {
        el.style.transformOrigin = 'top left';
        console.log('scale= ' ,image.scaleofImage);
        el.style.transform = `scale(${image.scaleofImage})`;
      }
      if ('x' in obj) el.style.left = image.x + 'px';
      if ('y' in obj) el.style.top = image.y + 'px';
    }else{
      if ('w' in obj) el.style.width = obj.w + 'px';
      if ('h' in obj) el.style.height = obj.h + 'px';
      if ('x' in obj) el.style.left = obj.x + 'px';
      if ('y' in obj) el.style.top = obj.y + 'px';
    }
    if('font_size' in obj) el.style.fontSize = obj.font_size
  }
}



export function initTemplateOne(slidesData) {
  const slideWrapper = document.getElementById('main-slides');
  slideWrapper.innerHTML = '';  

  slidesData.forEach((slide, index) => {
    const positions = templateOneParams[slide.style];
    const styles = templateOneParams[slide.style];

    const slideElement = document.createElement('div');
    slideElement.className = 'editor-slide';
    let slideHTML = '';

    switch (slide.style) {
      case 'title_slide':
        
        // Здесь рендерится титульный слайд
        slideHTML = `
          <div data-attr="${slide.id}" class="editor-slide-scaler" 
          style="background-image: url('backgrounds/backgroundOne/title-slide/title-slide.png');">
            <div class="editor-slide-inner ${slide.style}">
              <div class="slide-data ${slide.style}">
                <div  class="slide-title editable outFocus draggable " contenteditable="true"
                    style="font-size: ${styles.default.styles.title.font_size}px; 
                    width: ${styles.default.styles.title.width}px; left: ${positions.default.positions.title.x}px; 
                    top: ${positions.default.positions.title.y}px;">
                    ${(slide.title.text || slide.title) }
                </div>
                <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.default.styles.text.width}px; 
                    font-size: ${styles.default.styles.text.font_size}px; 
                    left: ${positions.default.positions.text.x}px; 
                    top: ${positions.default.positions.text.y}px;">
                    ${(slide.text[0].text || slide.text)}
                </div>
                <div id="editable-author-${index}" class="slide-text-pres_author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.default.styles.author_slide.width + 300}px; 
                    font-size: ${styles.default.styles.author_slide.font_size}px; 
                    left: ${positions.default.positions.author_slide.x}px; 
                    top: ${positions.default.positions.author_slide.y - 50}px;">
                    ${getPresAuthorText(slide)}
                </div>
                <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.default.styles.author_slide.width}px; 
                    font-size: ${styles.default.styles.author_slide.font_size}px; 
                    left: ${positions.default.positions.author_slide.x}px; 
                    top: ${positions.default.positions.author_slide.y}px;">
               ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                </div>
                <div class="image-wrapper ${slide.style}" 
                    style="left: ${positions.default.positions.image.x}px; 
                    top: ${positions.default.positions.image.y}px;">
                  <img src="${slide.image.src || slide.image}" class="content-image  ${slide.style}" style="height: ${styles.default.styles.image.height}px; 
                  width: ${styles.default.styles.image.width}px;" alt="Slide image">
                </div>
              </div>
            </div>
          </div>
        `;
        break;
      case 'landscape':
        // Здесь рендерится 16 на 9
        // Переменная landscapeRandom отвечает за рандомное отоброжение слайдов с одним текстом
        // В примере для слайда с текстом внизу был автор, но в Json он не приходил, поэтому его нет
        const landscapeRandom = Math.random() < 0.5 ? 'bottom' : 'left';
        if (landscapeRandom === 'bottom' && slide.text.length !== 3) {
          
          slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} bottom" src="backgrounds/backgroundOne/landscape/one-text-bottom.png">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextBottom.positions.title.x}px; 
                  top:${positions.oneTextBottom.positions.title.y}px; 
                  font-size: ${styles.oneTextBottom.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextBottom.positions.textOne.x}px; 
                  top:${positions.oneTextBottom.positions.textOne.y}px; 
                  font-size: ${styles.oneTextBottom.styles.text.font_size}px; 
                  width: ${styles.oneTextBottom.styles.text.width}px">
                  ${( slide.text[0].text || slide.text[0])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.oneTextBottom.styles.author_slide.width}px; 
                    font-size: ${styles.oneTextBottom.styles.author_slide.font_size}px; 
                    left: ${positions.oneTextBottom.positions.author_slide.x}px; 
                    top: ${positions.oneTextBottom.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
                </div>
              </div>
            `;
        } else if (slide.text.length === 3) {
          slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} threetext" src="backgrounds/backgroundOne/landscape/three-text-background.png">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[0].text || slide.text[0])} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textTwo.x}px; 
                  top:${positions.threeTexts.positions.textTwo.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[1].text || slide.text[1])} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textThree.x}px; 
                  top:${positions.threeTexts.positions.textThree.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[2].text || slide.text[2])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${positions.threeTexts.positions.author_slide.x}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
                </div>
              </div>
            `;
        } else if (landscapeRandom === 'left' && slide.text.length !== 3) {
          slideHTML = `
            <div class="editor-slide-scaler left" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} left" src="backgrounds/backgroundOne/landscape/one-text-left.png">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextLeft.positions.title.x}px; 
                  top:${positions.oneTextLeft.positions.title.y}px; 
                  font-size: ${styles.oneTextLeft.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextLeft.positions.textOne.x}px; 
                  top:${positions.oneTextLeft.positions.textOne.y}px; 
                  font-size: ${styles.oneTextLeft.styles.text.font_size}px; 
                  width: ${styles.oneTextLeft.styles.text.width}px">
                  ${( slide.text[0].text || slide.text[0])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.oneTextLeft.styles.author_slide.width}px; 
                    font-size: ${styles.oneTextLeft.styles.author_slide.font_size}px; 
                    left: ${positions.oneTextLeft.positions.author_slide.x}px; 
                    top: ${positions.oneTextLeft.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
                </div>
              </div>
            `;
        }
        break;
      case 'portrait':
        // Здесь рендерится 9 на 16
        let portraitRandom = Math.random() < 0.5 ? 'left' : 'right';
        portraitRandom = 'left';
        if (slide.text.length === 3) {         
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/portrait/three-text.png');">
                <div class="editor-slide-inner ${slide.style}">
                      <div class="image-wrapper left ${slide.style}"
                        style="
                          z-index: 0;
                          position: absolute;">
                        <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                        style="
                        width: ${styles.threeTexts.styles.image.width}px;
                        height: ${styles.threeTexts.styles.image.height}px;"/>
                      </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textTwo.x}px; 
                  top:${positions.threeTexts.positions.textTwo.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textThree.x}px; 
                  top:${positions.threeTexts.positions.textThree.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[2].text || slide.text[2]} </div>
              <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${positions.threeTexts.positions.author_slide.x}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
            `;
        } else if (slide.text.length === 2) {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/portrait/two-text.png');">
                <div class="editor-slide-inner ${slide.style}">
                   <div class="image-wrapper right ${slide.style}"
                        style="
                              z-index: 0;
                              position: absolute;">
                        <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                        style="
                        width: ${styles.twoTexts.styles.image.width}px;
                        height: ${styles.twoTexts.styles.image.height}px;"
                        >
                      </div>
                z-index: 0;">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.title.x}px; 
                  top:${positions.twoTexts.positions.title.y}px; 
                  font-size: ${styles.twoTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textOne.x}px; 
                  top:${positions.twoTexts.positions.textOne.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textTwo.x}px; 
                  top:${positions.twoTexts.positions.textTwo.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTexts.styles.author_slide.width}px; 
                    font-size: ${styles.twoTexts.styles.author_slide.font_size}px; 
                    left: ${positions.twoTexts.positions.author_slide.x}px; 
                    top: ${positions.twoTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
            `;

        } else if (portraitRandom === 'left') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/portrait/two-text.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper right ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTexts.styles.image.width}px;
                        height: ${styles.twoTexts.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.title.x}px; 
                  top:${positions.twoTexts.positions.title.y}px; 
                  font-size: ${styles.twoTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textOne.x}px; 
                  top:${positions.twoTexts.positions.textOne.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTexts.styles.author_slide.width}px; 
                    font-size: ${styles.twoTexts.styles.author_slide.font_size}px; 
                    left: ${positions.twoTexts.positions.author_slide.x}px; 
                    top: ${positions.twoTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
            `;
        } else if (portraitRandom === 'right') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/portrait/three-text.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper left ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.threeTexts.styles.image.width}px;
                        height: ${styles.threeTexts.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${(positions.twoTexts.positions.author_slide.x)}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
              </div>
            `;
        }
        break;
      case 'classic':
        // Здесь рендерится 3 на 4
        let classicRandom = Math.random() < 0.5 ? 'left' : 'right';
        // classicRandom = 'left';
        if (classicRandom === 'left') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/classic/left.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper right ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTextsLeft.styles.image.width}px;
                        height: ${styles.twoTextsLeft.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.title.x}px; 
                  top:${positions.twoTextsLeft.positions.title.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.textOne.x}px; 
                  top:${positions.twoTextsLeft.positions.textOne.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.text.font_size}px; 
                  width: ${styles.twoTextsLeft.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.textTwo.x}px; 
                  top:${positions.twoTextsLeft.positions.textTwo.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.text.font_size}px; 
                  width: ${styles.twoTextsLeft.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTextsLeft.styles.author_slide.width}px; 
                    font-size: ${styles.twoTextsLeft.styles.author_slide.font_size}px; 
                    left: ${positions.twoTextsLeft.positions.author_slide.x}px; 
                    top: ${positions.twoTextsLeft.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
              </div>
            `;
        } else if (classicRandom === 'right') {
          slideHTML = `
          
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundOne/classic/right.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper left ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTextsRight.styles.image.width}px;
                        height: ${styles.twoTextsRight.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.title.x}px; 
                  top:${positions.twoTextsRight.positions.title.y}px; 
                  font-size: ${styles.twoTextsRight.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.textOne.x}px; 
                  top:${positions.twoTextsRight.positions.textOne.y}px; 
                  font-size: ${styles.twoTextsRight.styles.text.font_size}px; 
                  width: ${styles.twoTextsRight.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.textTwo.x}px; 
                  top:${positions.twoTextsRight.positions.textTwo.y}px; 
                  font-size: ${styles.twoTextsRight.styles.text.font_size}px; 
                  width: ${styles.twoTextsRight.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTextsRight.styles.author_slide.width}px; 
                    font-size: ${styles.twoTextsRight.styles.author_slide.font_size}px; 
                    left: ${positions.twoTextsRight.positions.author_slide.x}px; 
                    top: ${positions.twoTextsRight.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
              </div>
            `;
        }


        break;
      case 'only_text':
        // Здесь рендерится слайд только с текстом
        if (slide.text.length === 1) {
          const onlyeOneTextOptions = ['left', 'right', 'center'];
          const onlyOneTextRandom = onlyeOneTextOptions[Math.floor(Math.random() * onlyeOneTextOptions.length)];
          if (onlyOneTextRandom === 'center') {
            slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/one_center.png');">
              <div class="editor-slide-inner ${slide.style}">
                <div class="slide-data">
                  <div class="slide-title editable outFocus draggable" contenteditable="true"
                      style="font-size: ${styles.oneCenter.styles.title.font_size}px; 
                      width: ${styles.oneCenter.styles.title.width}px; left: ${positions.oneCenter.positions.title.x}px; 
                      top: ${positions.oneCenter.positions.title.y}px;">
                      ${slide.title.text||slide.title}  
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.oneCenter.styles.textOne.width}px; 
                      font-size: ${styles.oneCenter.styles.textOne.font_size}px; 
                      left: ${positions.oneCenter.positions.textOne.x}px; 
                      top: ${positions.oneCenter.positions.textOne.y}px;">
                      ${slide.text[0].text || slide.text[0]}
                  </div>
                </div>
              </div>
            </div>
          `;
          
          } else if (onlyOneTextRandom === 'left') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/one_center.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.oneLeft.styles.title.font_size}px; 
                        width: ${styles.oneLeft.styles.title.width}px; left: ${positions.oneLeft.positions.title.x}px; 
                        top: ${positions.oneLeft.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable" contenteditable="true"
                        style="width: ${styles.oneLeft.styles.textOne.width}px; 
                        font-size: ${styles.oneLeft.styles.textOne.font_size}px; 
                        left: ${positions.oneLeft.positions.textOne.x}px; 
                        top: ${positions.oneLeft.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;  
          } else if (onlyOneTextRandom === 'right') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/one_right.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.oneRight.styles.title.font_size}px; 
                        width: ${styles.oneRight.styles.title.width}px; left: ${positions.oneRight.positions.title.x}px; 
                        top: ${positions.oneRight.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.oneRight.styles.textOne.width}px; 
                        font-size: ${styles.oneRight.styles.textOne.font_size}px; 
                        left: ${positions.oneRight.positions.textOne.x}px; 
                        top: ${positions.oneRight.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          } else {
            slideHTML = `
              <div class="editor-slide-scaler">
                <div class="editor-slide-inner">
                  <p>Неизвестный тип слайда</p>
                </div>
              </div>
            `;
          }
          break;
        } 
        else if (slide.text.length === 2) {
          let twoTextsRandom = Math.random() < 0.5 ? 'column' : 'flex';
          
          // twoTextsRandom = 'flex';
          if (twoTextsRandom === 'column') {
            slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/two_texts_column.png');">
              <div class="editor-slide-inner ${slide.style}">
                <div class="slide-data">
                  <div  class="slide-title editable outFocus draggable " contenteditable="true"
                      style="font-size: ${styles.twoColumns.styles.title.font_size}px; 
                      width: ${styles.twoColumns.styles.title.width}px; left: ${positions.twoColumns.positions.title.x}px; 
                      top: ${positions.twoColumns.positions.title.y}px;">
                      ${slide.title.text||slide.title}  
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.twoColumns.styles.textOne.width}px; 
                      font-size: ${styles.twoColumns.styles.textOne.font_size}px; 
                      left: ${positions.twoColumns.positions.textOne.x}px; 
                      top: ${positions.twoColumns.positions.textOne.y}px;">
                      ${slide.text[0].text || slide.text[0]}
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.twoColumns.styles.textTwo.width}px; 
                      font-size: ${styles.twoColumns.styles.textTwo.font_size}px; 
                      left: ${positions.twoColumns.positions.textTwo.x}px; 
                      top: ${positions.twoColumns.positions.textTwo.y}px;">
                      ${slide.text[1].text || slide.text[1]}
                  </div>
                </div>
              </div>
            </div>
          `;
          } else if (twoTextsRandom === 'flex') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/two_texts_flex.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.twoFlex.styles.title.font_size}px; 
                        width: ${styles.twoFlex.styles.title.width}px; left: ${positions.twoFlex.positions.title.x}px; 
                        top: ${positions.twoFlex.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.twoFlex.styles.textOne.width}px; 
                        font-size: ${styles.twoFlex.styles.textOne.font_size}px; 
                        left: ${positions.twoFlex.positions.textOne.x}px; 
                        top: ${positions.twoFlex.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.twoFlex.styles.textTwo.width}px; 
                        font-size: ${styles.twoFlex.styles.textTwo.font_size}px; 
                        left: ${positions.twoFlex.positions.textTwo.x}px; 
                        top: ${positions.twoFlex.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          } else {
            slideHTML = `
              <div class="editor-slide-scaler">
                <div class="editor-slide-inner">
                  <p>Неизвестный тип слайда</p>
                </div>
              </div>
            `;
          }
          break;
        } 
        else if (slide.text.length === 3) {

          const onlyThreeTextOptions = ['column', 'chaotic', 'flex'];
          let onlyThreeTextRandom = onlyThreeTextOptions[Math.floor(Math.random() * onlyThreeTextOptions.length)];
          // onlyThreeTextRandom = 'flex';
          if (onlyThreeTextRandom === 'column') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/three_text_column.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeColumns.styles.title.font_size}px; 
                        width: ${styles.threeColumns.styles.title.width}px; left: ${positions.threeColumns.positions.title.x}px; 
                        top: ${positions.threeColumns.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textOne.width}px; 
                        font-size: ${styles.threeColumns.styles.textOne.font_size}px; 
                        left: ${positions.threeColumns.positions.textOne.x}px; 
                        top: ${positions.threeColumns.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textTwo.width}px; 
                        font-size: ${styles.threeColumns.styles.textTwo.font_size}px; 
                        left: ${positions.threeColumns.positions.textTwo.x}px; 
                        top: ${positions.threeColumns.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textThree.width}px; 
                        font-size: ${styles.threeColumns.styles.textThree.font_size}px; 
                        left: ${positions.threeColumns.positions.textThree.x}px; 
                        top: ${positions.threeColumns.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
          else if (onlyThreeTextRandom === 'chaotic') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/three_text_chaotic.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeChaotic.styles.title.font_size}px; 
                        width: ${styles.threeChaotic.styles.title.width}px; left: ${positions.threeChaotic.positions.title.x}px; 
                        top: ${positions.threeChaotic.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textOne.width}px; 
                        font-size: ${styles.threeChaotic.styles.textOne.font_size}px; 
                        left: ${positions.threeChaotic.positions.textOne.x}px; 
                        top: ${positions.threeChaotic.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable "   contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textTwo.width}px; 
                        font-size: ${styles.threeChaotic.styles.textTwo.font_size}px; 
                        left: ${positions.threeChaotic.positions.textTwo.x}px; 
                        top: ${positions.threeChaotic.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textThree.width}px; 
                        font-size: ${styles.threeChaotic.styles.textThree.font_size}px; 
                        left: ${positions.threeChaotic.positions.textThree.x}px; 
                        top: ${positions.threeChaotic.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
          else if (onlyThreeTextRandom === 'flex') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/only-text/three_text_flex.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeFlex.styles.title.font_size}px; 
                        width: ${styles.threeFlex.styles.title.width}px; left: ${positions.threeFlex.positions.title.x}px; 
                        top: ${positions.threeFlex.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textOne.width}px; 
                        font-size: ${styles.threeFlex.styles.textOne.font_size}px; 
                        left: ${positions.threeFlex.positions.textOne.x}px; 
                        top: ${positions.threeFlex.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textTwo.width}px; 
                        font-size: ${styles.threeFlex.styles.textTwo.font_size}px; 
                        left: ${positions.threeFlex.positions.textTwo.x}px; 
                        top: ${positions.threeFlex.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textThree.width}px; 
                        font-size: ${styles.threeFlex.styles.textThree.font_size}px; 
                        left: ${positions.threeFlex.positions.textThree.x}px; 
                        top: ${positions.threeFlex.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
        }
        else {
          slideHTML = `
          <div class="editor-slide-scaler">
            <div class="editor-slide-inner">
              <p>Неизвестный тип слайда</p>
            </div>
          </div>
        `;
        }
        break;
      case 'thanks_slide':
        
        slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundOne/thanks-slide/thanks_slide.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.thanksSlide.styles.title.font_size}px; 
                        width: ${styles.thanksSlide.styles.title.width}px; left: ${positions.thanksSlide.positions.title.x}px; 
                        top: ${positions.thanksSlide.positions.title.y}px;">
                        ${slide.title.text||slide.title}
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.thanksSlide.styles.textOne.width}px; 
                        font-size: ${styles.thanksSlide.styles.textOne.font_size}px; 
                        left: ${positions.thanksSlide.positions.textOne.x}px; 
                        top: ${positions.thanksSlide.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;
            break;
      default:
        slideHTML = `
          <div class="editor-slide-scaler">
            <div class="editor-slide-inner">
              <p>Неизвестный тип слайда</p>
            </div>
          </div>
        `;
    }

    slideElement.id = (`slide-${index}`);
    slideElement.innerHTML = slideHTML;
    slideElement.dataset.index = index;
    slideWrapper.appendChild(slideElement);
  });
}

export function initTemplateTwo(slidesData) {

  const slideWrapper = document.getElementById('main-slides');
  slideWrapper.innerHTML = '';

  slidesData.forEach((slide, index) => {

    const positions = templateOneParams[slide.style];
    const styles = templateOneParams[slide.style];

    const slideElement = document.createElement('div');
    slideElement.className = 'editor-slide';
    let slideHTML = '';

    switch (slide.style) {
      case 'title_slide':  
        // Здесь рендерится титульный слайд
        slideHTML = `
          <div data-attr="${slide.id}" class="editor-slide-scaler" 
          style="background-image: url('backgrounds/backgroundsTwo/title-slide/title-slide.png');">
            <div class="editor-slide-inner ${slide.style}">
              <div class="slide-data ${slide.style}">
                <div id="editable-title-${index}" class="slide-title editable outFocus draggable  " contenteditable="true"
                    style="font-size: ${styles.default.styles.title.font_size}px; 
                    width: ${styles.default.styles.title.width}px; left: ${positions.default.positions.title.x}px; 
                    top: ${positions.default.positions.title.y}px;">
                    ${(slide.title.text || slide.title) }  
                </div>
                <div id="editable-text-${index}" class="slide-text editable outFocus draggable  " contenteditable="true"
                    style="width: ${styles.default.styles.text.width}px; 
                    font-size: ${styles.default.styles.text.font_size}px; 
                    left: ${positions.default.positions.text.x}px; 
                    top: ${positions.default.positions.text.y}px;">
                    ${(slide.text[0].text || slide.text)}
                </div>
                <div class="image-wrapper ${slide.style}" 
                    style="left: ${positions.default.positions.image.x}px; 
                    top: ${positions.default.positions.image.y}px;">
                  <img src="${slide.image.src || slide.image}" class="content-image  ${slide.style}" style="height: ${styles.default.styles.image.height}px; 
                  width: ${styles.default.styles.image.width}px;" alt="Slide image">
                </div>
                <div id="editable-author-${index}" class="slide-text-pres_author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.default.styles.author_slide.width + 300}px; 
                    font-size: ${styles.default.styles.author_slide.font_size}px; 
                    left: ${positions.default.positions.author_slide.x}px; 
                    top: ${positions.default.positions.author_slide.y - 50}px;">
                    ${getPresAuthorText(slide)}
                </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.default.styles.author_slide.width}px; 
                    font-size: ${styles.default.styles.author_slide.font_size}px; 
                    left: ${positions.default.positions.author_slide.x}px; 
                    top: ${positions.default.positions.author_slide.y}px;">
                  ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
              </div>
            </div>
          </div>
        `;
        break;
      case 'landscape':
        // Здесь рендерится 16 на 9
        // Переменная landscapeRandom отвечает за рандомное отоброжение слайдов с одним текстом
        // В примере для слайда с текстом внизу был автор, но в Json он не приходил, поэтому его нет
        const landscapeRandom = Math.random() < 0.5 ? 'bottom' : 'left';
        if (landscapeRandom === 'bottom' && slide.text.length !== 3) {
          slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} bottom" src="backgrounds/backgroundsTwo/landscape/one-text-bottom.png">
                  <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextBottom.positions.title.x}px; 
                  top:${positions.oneTextBottom.positions.title.y}px; 
                  font-size: ${styles.oneTextBottom.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextBottom.positions.textOne.x}px; 
                  top:${positions.oneTextBottom.positions.textOne.y}px; 
                  font-size: ${styles.oneTextBottom.styles.text.font_size}px; 
                  width: ${styles.oneTextBottom.styles.text.width}px">
                  ${( slide.text[0].text || slide.text[0])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.oneTextBottom.styles.author_slide.width}px; 
                    font-size: ${styles.oneTextBottom.styles.author_slide.font_size}px; 
                    left: ${positions.oneTextBottom.positions.author_slide.x}px; 
                    top: ${positions.oneTextBottom.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
              </div>
            `;
        } else if (slide.text.length === 3) {
          slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} threetext" src="backgrounds/backgroundsTwo/landscape/three-text-flex.png">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[0].text || slide.text[0])} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textTwo.x}px; 
                  top:${positions.threeTexts.positions.textTwo.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[1].text || slide.text[1])} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textThree.x}px; 
                  top:${positions.threeTexts.positions.textThree.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${(slide.text[2].text || slide.text[2])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${positions.threeTexts.positions.author_slide.x}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
                 </div>
              </div>
            `;
        } else if (landscapeRandom === 'left' && slide.text.length !== 3) {

          slideHTML = `
            <div class="editor-slide-scaler left" style="background-image: url('${(slide.bg_Image?.src || slide.image)}');">
                <div class="editor-slide-inner ${slide.style}">
                <img class="content-image ${slide.style} left" src="backgrounds/backgroundsTwo/landscape/one-text-left.png">
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextLeft.positions.title.x}px; 
                  top:${positions.oneTextLeft.positions.title.y}px; 
                  font-size: ${styles.oneTextLeft.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.oneTextLeft.positions.textOne.x}px; 
                  top:${positions.oneTextLeft.positions.textOne.y}px; 
                  font-size: ${styles.oneTextLeft.styles.text.font_size}px; 
                  width: ${styles.oneTextLeft.styles.text.width}px">
                  ${( slide.text[0].text || slide.text[0])} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.oneTextLeft.styles.author_slide.width}px; 
                    font-size: ${styles.oneTextLeft.styles.author_slide.font_size}px; 
                    left: ${positions.oneTextLeft.positions.author_slide.x}px; 
                    top: ${positions.oneTextLeft.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
                 </div>
              </div>
            `;
        }
        break;
      case 'portrait':
        // Здесь рендерится 9 на 16
        let portraitRandom = Math.random() < 0.5 ? 'left' : 'right';
        portraitRandom = 'left';
        if (slide.text.length === 3) {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/portrait/three-text.png');">
                              <div class="editor-slide-inner ${slide.style}">
                      <div class="image-wrapper left ${slide.style}"
                        style="
                          z-index: 0;
                          position: absolute;">
                        <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                        style="
                        width: ${styles.threeTexts.styles.image.width}px;
                        height: ${styles.threeTexts.styles.image.height}px;"/>
                      </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textTwo.x}px; 
                  top:${positions.threeTexts.positions.textTwo.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textThree.x}px; 
                  top:${positions.threeTexts.positions.textThree.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[2].text || slide.text[2]} </div>
              <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${positions.threeTexts.positions.author_slide.x}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
            `;
        } else if (slide.text.length === 2) {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/portrait/two-text.png');">
                 <div class="editor-slide-inner ${slide.style}">
                   <div class="image-wrapper right ${slide.style}"
                        style="
                              z-index: 0;
                              position: absolute;">
                        <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                        style="width: ${styles.twoTexts.styles.image.width}px;
                        height: ${styles.twoTexts.styles.image.height}px;"
                        >
                      </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.title.x}px; 
                  top:${positions.twoTexts.positions.title.y}px; 
                  font-size: ${styles.twoTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textOne.x}px; 
                  top:${positions.twoTexts.positions.textOne.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textTwo.x}px; 
                  top:${positions.twoTexts.positions.textTwo.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTexts.styles.author_slide.width}px; 
                    font-size: ${styles.twoTexts.styles.author_slide.font_size}px; 
                    left: ${positions.twoTexts.positions.author_slide.x}px; 
                    top: ${positions.twoTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
              
            `;

        } else if (portraitRandom === 'left') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/portrait/one-text-right.png');">
                            <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper right ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTexts.styles.image.width}px;
                        height: ${styles.twoTexts.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.title.x}px; 
                  top:${positions.twoTexts.positions.title.y}px; 
                  font-size: ${styles.twoTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTexts.positions.textOne.x}px; 
                  top:${positions.twoTexts.positions.textOne.y}px; 
                  font-size: ${styles.twoTexts.styles.text.font_size}px; 
                  width: ${styles.twoTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTexts.styles.author_slide.width}px; 
                    font-size: ${styles.twoTexts.styles.author_slide.font_size}px; 
                    left: ${positions.twoTexts.positions.author_slide.x}px; 
                    top: ${positions.twoTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
                </div>
              </div>
            `;
        } else if (portraitRandom === 'right') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/portrait/one-text-left.png');">
                  <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper left ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.threeTexts.styles.image.width}px;
                        height: ${styles.threeTexts.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.title.x}px; 
                  top:${positions.threeTexts.positions.title.y}px; 
                  font-size: ${styles.threeTexts.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.threeTexts.positions.textOne.x}px; 
                  top:${positions.threeTexts.positions.textOne.y}px; 
                  font-size: ${styles.threeTexts.styles.text.font_size}px; 
                  width: ${styles.threeTexts.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.threeTexts.styles.author_slide.width}px; 
                    font-size: ${styles.threeTexts.styles.author_slide.font_size}px; 
                    left: ${(positions.twoTexts.positions.author_slide.x)}px; 
                    top: ${positions.threeTexts.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}
                 </div>
              </div>
            `;
        }
        break;
      case 'classic':
        // Здесь рендерится 3 на 4
        let classicRandom = Math.random() < 0.5 ? 'left' : 'right';
        // classicRandom = 'left';
        if (classicRandom === 'left') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/classic/two-text-left.png');">
                 <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper right ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTextsLeft.styles.image.width}px;
                        height: ${styles.twoTextsLeft.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.title.x}px; 
                  top:${positions.twoTextsLeft.positions.title.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.textOne.x}px; 
                  top:${positions.twoTextsLeft.positions.textOne.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.text.font_size}px; 
                  width: ${styles.twoTextsLeft.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsLeft.positions.textTwo.x}px; 
                  top:${positions.twoTextsLeft.positions.textTwo.y}px; 
                  font-size: ${styles.twoTextsLeft.styles.text.font_size}px; 
                  width: ${styles.twoTextsLeft.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTextsLeft.styles.author_slide.width}px; 
                    font-size: ${styles.twoTextsLeft.styles.author_slide.font_size}px; 
                    left: ${positions.twoTextsLeft.positions.author_slide.x}px; 
                    top: ${positions.twoTextsLeft.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
              </div>
            `;
        } else if (classicRandom === 'right') {
          slideHTML = `
            <div class="editor-slide-scaler" style="z-index: 1;background-image: url('backgrounds/backgroundsTwo/classic/two-text-right.png');">
              <div class="editor-slide-inner ${slide.style}">
                  <div class="image-wrapper left ${slide.style}"
                    style="
                      z-index: 0;
                      position: absolute;">
                    <img class="content-image ${slide.style}" src="${(slide.image.src || slide.image)}"
                      style="
                        width: ${styles.twoTextsRight.styles.image.width}px;
                        height: ${styles.twoTextsRight.styles.image.height}px;">
                  </div>
                <div class="slide-data">
                  <div class="slide-title ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.title.x}px; 
                  top:${positions.twoTextsRight.positions.title.y}px; 
                  font-size: ${styles.twoTextsRight.styles.title.font_size}px">${slide.title.text||slide.title}</div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.textOne.x}px; 
                  top:${positions.twoTextsRight.positions.textOne.y}px; 
                  font-size: ${styles.twoTextsRight.styles.text.font_size}px; 
                  width: ${styles.twoTextsRight.styles.text.width}px">
                  ${slide.text[0].text || slide.text[0]} </div>
                  <div class="slide-text ${slide.style} editable outFocus draggable " 
                  contenteditable="true" style="left: ${positions.twoTextsRight.positions.textTwo.x}px; 
                  top:${positions.twoTextsRight.positions.textTwo.y}px; 
                  font-size: ${styles.twoTextsRight.styles.text.font_size}px; 
                  width: ${styles.twoTextsRight.styles.text.width}px">
                  ${slide.text[1].text || slide.text[1]} </div>
                                  <div id="editable-author-${index}" class="slide-text-author editable outFocus draggable " contenteditable="true"
                    style="width: ${styles.twoTextsRight.styles.author_slide.width}px; 
                    font-size: ${styles.twoTextsRight.styles.author_slide.font_size}px; 
                    left: ${positions.twoTextsRight.positions.author_slide.x}px; 
                    top: ${positions.twoTextsRight.positions.author_slide.y}px;">
                      ${renderAuthorHTML(slide.author || slide.author_slide.author)}

                 </div>
              </div>
            `;
        }


        break;
      case 'only_text':
        // Здесь рендерится слайд только с текстом
        if (slide.text.length === 1) {
          const onlyeOneTextOptions = ['left', 'right', 'center'];
          const onlyOneTextRandom = onlyeOneTextOptions[Math.floor(Math.random() * onlyeOneTextOptions.length)];
          if (onlyOneTextRandom === 'center') {
            slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/one-text-center.png');">
              <div class="editor-slide-inner ${slide.style}">
                <div class="slide-data">
                  <div class="slide-title editable outFocus draggable" contenteditable="true"
                      style="font-size: ${styles.oneCenter.styles.title.font_size}px; 
                      width: ${styles.oneCenter.styles.title.width}px; left: ${positions.oneCenter.positions.title.x}px; 
                      top: ${positions.oneCenter.positions.title.y}px;">
                      ${slide.title.text||slide.title}  
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.oneCenter.styles.textOne.width}px; 
                      font-size: ${styles.oneCenter.styles.textOne.font_size}px; 
                      left: ${positions.oneCenter.positions.textOne.x}px; 
                      top: ${positions.oneCenter.positions.textOne.y}px;">
                      ${slide.text[0].text || slide.text[0]}
                  </div>
                </div>
              </div>
            </div>
          `;
          } else if (onlyOneTextRandom === 'left') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/one-text-center.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.oneLeft.styles.title.font_size}px; 
                        width: ${styles.oneLeft.styles.title.width}px; left: ${positions.oneLeft.positions.title.x}px; 
                        top: ${positions.oneLeft.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable" contenteditable="true"
                        style="width: ${styles.oneLeft.styles.textOne.width}px; 
                        font-size: ${styles.oneLeft.styles.textOne.font_size}px; 
                        left: ${positions.oneLeft.positions.textOne.x}px; 
                        top: ${positions.oneLeft.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          } else if (onlyOneTextRandom === 'right') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/one-text-right.png');">
               <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.oneRight.styles.title.font_size}px; 
                        width: ${styles.oneRight.styles.title.width}px; left: ${positions.oneRight.positions.title.x}px; 
                        top: ${positions.oneRight.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.oneRight.styles.textOne.width}px; 
                        font-size: ${styles.oneRight.styles.textOne.font_size}px; 
                        left: ${positions.oneRight.positions.textOne.x}px; 
                        top: ${positions.oneRight.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          } else {
            slideHTML = `
              <div class="editor-slide-scaler">
                <div class="editor-slide-inner">
                  <p>Неизвестный тип слайда</p>
                </div>
              </div>
            `;
          }
        } 
        else if (slide.text.length === 2) {
          let twoTextsRandom = Math.random() < 0.5 ? 'column' : 'flex';
          
          // twoTextsRandom = 'flex';
          if (twoTextsRandom === 'column') {
            slideHTML = `
            <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/two-text-column.png');">
                           <div class="editor-slide-inner ${slide.style}">
                <div class="slide-data">
                  <div  class="slide-title editable outFocus draggable " contenteditable="true"
                      style="font-size: ${styles.twoColumns.styles.title.font_size}px; 
                      width: ${styles.twoColumns.styles.title.width}px; left: ${positions.twoColumns.positions.title.x}px; 
                      top: ${positions.twoColumns.positions.title.y}px;">
                      ${slide.title.text||slide.title}  
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.twoColumns.styles.textOne.width}px; 
                      font-size: ${styles.twoColumns.styles.textOne.font_size}px; 
                      left: ${positions.twoColumns.positions.textOne.x}px; 
                      top: ${positions.twoColumns.positions.textOne.y}px;">
                      ${slide.text[0].text || slide.text[0]}
                  </div>
                  <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                      style="width: ${styles.twoColumns.styles.textTwo.width}px; 
                      font-size: ${styles.twoColumns.styles.textTwo.font_size}px; 
                      left: ${positions.twoColumns.positions.textTwo.x}px; 
                      top: ${positions.twoColumns.positions.textTwo.y}px;">
                      ${slide.text[1].text || slide.text[1]}
                  </div>
                </div>
              </div>
            </div>
          `;
          } else if (twoTextsRandom === 'flex') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/two-text-flex.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.twoFlex.styles.title.font_size}px; 
                        width: ${styles.twoFlex.styles.title.width}px; left: ${positions.twoFlex.positions.title.x}px; 
                        top: ${positions.twoFlex.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.twoFlex.styles.textOne.width}px; 
                        font-size: ${styles.twoFlex.styles.textOne.font_size}px; 
                        left: ${positions.twoFlex.positions.textOne.x}px; 
                        top: ${positions.twoFlex.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.twoFlex.styles.textTwo.width}px; 
                        font-size: ${styles.twoFlex.styles.textTwo.font_size}px; 
                        left: ${positions.twoFlex.positions.textTwo.x}px; 
                        top: ${positions.twoFlex.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          } else {
            slideHTML = `
              <div class="editor-slide-scaler">
                <div class="editor-slide-inner">
                  <p>Неизвестный тип слайда</p>
                </div>
              </div>
            `;
          }
          
        } 
        else if (slide.text.length === 3) {

          const onlyThreeTextOptions = ['column', 'chaotic', 'flex'];
          let onlyThreeTextRandom = onlyThreeTextOptions[Math.floor(Math.random() * onlyThreeTextOptions.length)];
          // onlyThreeTextRandom = 'flex';
          if (onlyThreeTextRandom === 'column') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/three-text-column.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeColumns.styles.title.font_size}px; 
                        width: ${styles.threeColumns.styles.title.width}px; left: ${positions.threeColumns.positions.title.x}px; 
                        top: ${positions.threeColumns.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textOne.width}px; 
                        font-size: ${styles.threeColumns.styles.textOne.font_size}px; 
                        left: ${positions.threeColumns.positions.textOne.x}px; 
                        top: ${positions.threeColumns.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textTwo.width}px; 
                        font-size: ${styles.threeColumns.styles.textTwo.font_size}px; 
                        left: ${positions.threeColumns.positions.textTwo.x}px; 
                        top: ${positions.threeColumns.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeColumns.styles.textThree.width}px; 
                        font-size: ${styles.threeColumns.styles.textThree.font_size}px; 
                        left: ${positions.threeColumns.positions.textThree.x}px; 
                        top: ${positions.threeColumns.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
          else if (onlyThreeTextRandom === 'chaotic') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/three-text-chaotic.png');">
               <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeChaotic.styles.title.font_size}px; 
                        width: ${styles.threeChaotic.styles.title.width}px; left: ${positions.threeChaotic.positions.title.x}px; 
                        top: ${positions.threeChaotic.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textOne.width}px; 
                        font-size: ${styles.threeChaotic.styles.textOne.font_size}px; 
                        left: ${positions.threeChaotic.positions.textOne.x}px; 
                        top: ${positions.threeChaotic.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable "   contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textTwo.width}px; 
                        font-size: ${styles.threeChaotic.styles.textTwo.font_size}px; 
                        left: ${positions.threeChaotic.positions.textTwo.x}px; 
                        top: ${positions.threeChaotic.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeChaotic.styles.textThree.width}px; 
                        font-size: ${styles.threeChaotic.styles.textThree.font_size}px; 
                        left: ${positions.threeChaotic.positions.textThree.x}px; 
                        top: ${positions.threeChaotic.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
          else if (onlyThreeTextRandom === 'flex') {
            slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/only-text/three-text-flex.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.threeFlex.styles.title.font_size}px; 
                        width: ${styles.threeFlex.styles.title.width}px; left: ${positions.threeFlex.positions.title.x}px; 
                        top: ${positions.threeFlex.positions.title.y}px;">
                        ${slide.title.text||slide.title}  
                    </div>
                    <div id="editable-text-${index}-1" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textOne.width}px; 
                        font-size: ${styles.threeFlex.styles.textOne.font_size}px; 
                        left: ${positions.threeFlex.positions.textOne.x}px; 
                        top: ${positions.threeFlex.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                    <div id="editable-text-${index}-2" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textTwo.width}px; 
                        font-size: ${styles.threeFlex.styles.textTwo.font_size}px; 
                        left: ${positions.threeFlex.positions.textTwo.x}px; 
                        top: ${positions.threeFlex.positions.textTwo.y}px;">
                        ${slide.text[1].text || slide.text[1]}
                    </div>
                    <div id="editable-text-${index}-3" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.threeFlex.styles.textThree.width}px; 
                        font-size: ${styles.threeFlex.styles.textThree.font_size}px; 
                        left: ${positions.threeFlex.positions.textThree.x}px; 
                        top: ${positions.threeFlex.positions.textThree.y}px;">
                        ${slide.text[2].text || slide.text[2]}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
        }
        else {
          slideHTML = `
          <div class="editor-slide-scaler">
            <div class="editor-slide-inner">
              <p>Неизвестный тип слайда</p>
            </div>
          </div>
        `;
        }
        break;
      case 'thanks_slide':
        slideHTML = `
              <div class="editor-slide-scaler" style="background-image: url('backgrounds/backgroundsTwo/thanks-slide/thanks-slide.png');">
                <div class="editor-slide-inner ${slide.style}">
                  <div class="slide-data">
                    <div  class="slide-title editable outFocus draggable " contenteditable="true"
                        style="font-size: ${styles.thanksSlide.styles.title.font_size}px; 
                        width: ${styles.thanksSlide.styles.title.width}px; left: ${positions.thanksSlide.positions.title.x}px; 
                        top: ${positions.thanksSlide.positions.title.y}px;">
                        ${slide.title.text||slide.title}
                    </div>
                    <div id="editable-text-${index}" class="slide-text editable outFocus draggable " contenteditable="true"
                        style="width: ${styles.thanksSlide.styles.textOne.width}px; 
                        font-size: ${styles.thanksSlide.styles.textOne.font_size}px; 
                        left: ${positions.thanksSlide.positions.textOne.x}px; 
                        top: ${positions.thanksSlide.positions.textOne.y}px;">
                        ${slide.text[0].text || slide.text[0]}
                    </div>
                  </div>
                </div>
              </div>
            `;
            break;
      default:
        slideHTML = `
          <div class="editor-slide-scaler">
            <div class="editor-slide-inner">
              <p>Неизвестный тип слайда</p>
            </div>
          </div>
        `;
    }

    slideElement.id = (`slide-${index}`);
    slideElement.innerHTML = slideHTML;
    slideElement.dataset.index = index;
    slideWrapper.appendChild(slideElement);
  });
}
