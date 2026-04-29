// Evitar que el navegador restaure la posición de scroll al refrescar. Se recarga la página a la posición de inicio
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const prefetchedImages = new Set();

//Variables globales
let currentMonth = null;
let currentIndex = 0;
let currentMediaList = [];

//Para renderizar según la selección del ensayo
function renderMonthFilter() {
  const months = Object.keys(mediaData) //mediaData viene de la información contenida en media.js
    .sort((a, b) => {
      const numA = parseInt(a.split(".")[0]);
      const numB = parseInt(b.split(".")[0]);
      return numA - numB;  //Orden numérico 1, 2, 3...
    });
  const nav = document.getElementById('month-filter');
  nav.innerHTML = '';

  /* const allBtn = document.createElement('button');
   allBtn.textContent = '0. Todas las imágenes'; //Botón que muestra todas las imágenes agrupadas de todos los ensayos
   allBtn.className = (!currentMonth) ? 'active' : '';
   allBtn.onclick = () => {
     currentMonth = null;
     renderGallery();
     renderMonthFilter();
   };
   nav.appendChild(allBtn); */

  months.forEach(month => { //Botón por ensayo que actualiza la selección del ensayo escogido y el renderizado de la galería
    const btn = document.createElement('button');
    btn.textContent = month;
    btn.className = (month === currentMonth) ? 'active' : '';
    btn.onclick = () => {
      currentMonth = month;
      renderGallery();
      renderMonthFilter();
    };
    nav.appendChild(btn);
  });
}

function renderGallery() {
  const gallery = document.getElementById('gallery');
  gallery.innerHTML = '';
  let items = [];

  /* Selecciona los archivos que muestra según la opción seleccionada
  if (currentMonth) {
    items = mediaData[currentMonth] || [];
  } else {
    items = Object.values(mediaData).flat();
  } */

  //Selecciona los archivos que muestra según la opción seleccionada
  if (currentMonth && mediaData[currentMonth]) {
    items = mediaData[currentMonth];
  } else {
    items = [];
  }


  currentMediaList = items;

  //Crea cada elemento de la galería
  items.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'media-item';

    //Prefetch en escritorio (hover)
    div.addEventListener('mouseenter', () => {
      if (item.type !== 'image') return;

      if (prefetchedImages.has(item.src)) return;

      const img = new Image();
      img.src = item.src;
      prefetchedImages.add(item.src)

    });

    //Prefetch en móvil (primer toque)
    div.addEventListener('touchstart', () => {
      if (item.type !== 'image') return;
      if (prefetchedImages.has(item.src)) return;

      const img = new Image();
      img.src = item.file;
      prefetchedImages.add(item.src);
    }, { passive: true });

    //Click normal (no cambia)
    div.onclick = () => {
      openLightbox(idx);
    };

    let mediaElement;


    if (item.type === 'image') {
      mediaElement = document.createElement('img');

      //Si no hay thumbs, usar directamente la imagen
      mediaElement.src = item.src;

      mediaElement.alt = item.title || '';
      mediaElement.className = 'media-thumb';
      mediaElement.loading = "lazy";
    }

    else if (item.iframe) { //Características de los vídeos de YouTube (iframe)

      // Si hay miniatura, mostrar imagen
      if (item.thumbnail) {
        mediaElement = document.createElement('img');
        mediaElement.src = item.thumbnail;
        mediaElement.className = 'media-thumb';
        mediaElement.alt = "thumbnail";
        mediaElement.loading = "lazy"
      }

      // Si no hay miniatura, mostrar iframe
      else {
        mediaElement = document.createElement('iframe');
        mediaElement.src = item.src;
        mediaElement.className = 'media-thumb';
        mediaElement.width = "100%";
        mediaElement.height = "210";
        mediaElement.frameBorder = "0";
        mediaElement.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        mediaElement.allowFullscreen = true;
      }


    } else if (item.type === 'video') {
      mediaElement = document.createElement('video');
      mediaElement.src = item.src;
      mediaElement.className = 'media-thumb';
      mediaElement.muted = true;
      mediaElement.playsInline = true;
      mediaElement.controls = false;
      mediaElement.poster = item.poster || '';
    }

    div.appendChild(mediaElement);

    const description = document.createElement('div'); //Descripción debajo de cada miniatura
    description.className = 'media-description';
    description.innerHTML = item.description || '';
    div.appendChild(description);

    gallery.appendChild(div);
  });
}

function openLightbox(idx) { //Abrir el lightbox (visor a pantalla completa)
  currentIndex = idx;
  const lightbox = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  content.innerHTML = '';
  const item = currentMediaList[idx];

  //Ocultar la hamburguesa cuando se abre el lightbox
  if (mobileMonthToggle) {
    mobileMonthToggle.style.display = 'none';
  }

  //Renderizado según el tipo de elemento (imagen o vídeo)
  if (item.type === 'image') {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.title || '';
    content.appendChild(img);
  }

  else if (item.iframe) {
    const iframe = document.createElement('iframe');
    iframe.src = item.src;
    iframe.width = "90%";
    iframe.height = "80%";
    iframe.frameBorder = "0";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    content.appendChild(iframe);
  } else if (item.type === 'video') {
    const video = document.createElement('video');
    video.src = item.file;
    video.controls = true;
    video.autoplay = true;
    video.style.background = '#fff';
    content.appendChild(video);
  }


  //Descripción debajo de cada elemento dentro del lightbox (visor a pantalla completa)
  const desc = document.createElement('div');
  desc.className = 'media-description';
  desc.innerHTML = item.description || '';
  desc.style.marginTop = "1rem";
  desc.style.textAlign = "center";
  desc.style.fontSize = "0.9rem";

  desc.style.width = "100%";
  desc.style.maxWidth = "90%";


  content.appendChild(desc);


  lightbox.classList.remove('hidden');
}

function closeLightbox() { //Cerrar el lightbox (visor a pantalla completa)
  document.getElementById('lightbox').classList.add('hidden');
  document.getElementById('lightbox-content').innerHTML = '';

  //Volver a mostrar la hamburguesa al cerrar el lightbox
  if (mobileMonthToggle) {
    mobileMonthToggle.style.display = '';
  }
}


function showPrev() { //Para navegar entre elementos (anterior y posterior)
  if (currentIndex > 0) {
    openLightbox(currentIndex - 1);
  }
}

function showNext() {
  if (currentIndex < currentMediaList.length - 1) {
    openLightbox(currentIndex + 1);
  }
}

//Eventos de control
document.getElementById('close').onclick = closeLightbox;
document.getElementById('prev').onclick = showPrev;
document.getElementById('next').onclick = showNext;

//Controles visuales
document.addEventListener('keydown', function (e) {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox.classList.contains('hidden')) {
    //Accesibilidad por teclado (esc para salir y flechas izquierda y derecha para moverse entre elementos)
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  }
});

//Inicializar
renderMonthFilter();


//Forzar selección del primer ensayo cada vez que se carga la web
const months = Object.keys(mediaData).sort((a, b) => {
  const numA = parseInt(a.split(".")[0]);
  const numB = parseInt(b.split(".")[0]);
  return numA - numB;
});

currentMonth = months[0]; //Primer bloque
renderGallery();
renderMonthFilter();


//Subir arriba al inicio una vez la página está completamente cargada
window.addEventListener('load', () => {
  window.scrollTo(0, 0);
});

//Menú móvil (hamburguesa)
const mobileMonthToggle = document.getElementById('mobile-month-toggle');
const monthFilter = document.getElementById('month-filter');


function getScrollbarWidth() {
  return window.innerWidth - document.documentElement.clientWidth;
}

//Abrir y cerrar el menú hamburguesa
function openMobileMenu() {
  monthFilter.classList.add('open');
  mobileMonthToggle.classList.add('open-menu');
}

function closeMobileMenu() {
  monthFilter.classList.remove('open');
  mobileMonthToggle.classList.remove('open-menu');
}


if (mobileMonthToggle && monthFilter) {
  mobileMonthToggle.addEventListener('click', () => { //Click en la hamburguesa
    const isOpen = monthFilter.classList.contains('open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });
}

//Cerrar menú hamburguesa siempre que se pulse un ensayo
monthFilter.addEventListener('click', (e) => {
  if (e.target.tagName === 'BUTTON') {
    closeMobileMenu();
  }
});


//Mover la hamburguesa directamente al "body" para evitar desplazamientos
(function moveMobileToggleToBody() {
  const btn = document.getElementById('mobile-month-toggle');
  if (!btn) return;

  if (btn.parentElement !== document.body) {
    document.body.appendChild(btn);
  }
})();

const mobileToggle = document.getElementById('mobile-month-toggle');


const HAMBURGER_SHOW_THRESHOLD = 20; //Ajustar el rango

function controlHamburgerVisibility() {
  if (window.scrollY <= HAMBURGER_SHOW_THRESHOLD) {
    mobileToggle.classList.remove('hidden');
  } else {
    mobileToggle.classList.add('hidden');
  }
}


//Al cargar la página
controlHamburgerVisibility();

//Al hacer scroll
window.addEventListener('scroll', controlHamburgerVisibility);

//Umbral para mostrar u ocultar la X dentro del menú
const MENU_TOGGLE_SHOW_THRESHOLD = 20;

//Controlar visibilidad de la X según scroll dentro del menú
function controlToggleInsideMenu() {
  //Solo ocurre si el menú está abierto
  if (!monthFilter.classList.contains('open')) return;

  if (monthFilter.scrollTop <= MENU_TOGGLE_SHOW_THRESHOLD) {
    mobileToggle.classList.remove('hidden');
  } else {
    mobileToggle.classList.add('hidden');
  }
}

//Scroll del menú
monthFilter.addEventListener('scroll', controlToggleInsideMenu);