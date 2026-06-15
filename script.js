// DATA DE INÍCIO (AJUSTE SE PRECISAR)
const startDate = new Date(2025, 9, 17);

let FOTOS_LIST = [];
let currentSlide = 0;
let slideInterval = null;
let isAnimating = false;
let touchStartX = 0;
let musicPlaying = false;
let audio = null;

// INICIALIZAR TUDO
document.addEventListener('DOMContentLoaded', () => {
    audio = document.getElementById('bgMusic');
    
    // Configurar o botão de entrada
    const enterBtn = document.getElementById('enterBtn');
    const overlay = document.getElementById('welcomeOverlay');
    const mainContent = document.getElementById('mainContent');
    const musicBtn = document.getElementById('musicBtn');
    
    if (enterBtn) {
        enterBtn.addEventListener('click', () => {
            // Tocar música
            if (audio) {
                audio.volume = 0.5;
                audio.play().then(() => {
                    musicPlaying = true;
                    musicBtn.style.display = 'flex';
                    updateMusicBtn(true);
                    console.log('🎵 Música tocando!');
                }).catch(err => {
                    console.error('Erro:', err);
                    alert('Clique novamente para tocar a música!');
                });
            }
            
            // Esconder overlay e mostrar conteúdo
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                mainContent.style.display = 'block';
                mainContent.style.animation = 'fadeSlideUp 0.8s ease both';
            }, 500);
        });
    }
    
    // Iniciar tudo
    createStars();
    showCurrentDate();
    updateCounter();
    loadFotosFromJSON();
    setInterval(updateCounter, 1000);
    setInterval(createHeart, 1800);
    
    // Controles do slideshow
    const wrapper = document.getElementById('slideshowWrapper');
    if (wrapper) {
        wrapper.addEventListener('mouseenter', () => clearInterval(slideInterval));
        wrapper.addEventListener('mouseleave', startAutoPlay);
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') nextSlide();
        if (e.key === 'ArrowLeft') prevSlide();
    });
});

// CONTROLE DA MÚSICA
window.toggleMusic = function() {
    if (!audio) audio = document.getElementById('bgMusic');
    if (!audio) return;
    
    if (musicPlaying) {
        audio.pause();
        musicPlaying = false;
        updateMusicBtn(false);
    } else {
        audio.play().then(() => {
            musicPlaying = true;
            updateMusicBtn(true);
        }).catch(err => console.log('Erro:', err));
    }
};

function updateMusicBtn(playing) {
    const btn = document.getElementById('musicBtn');
    if (!btn) return;
    const icon = btn.querySelector('.music-icon');
    const label = btn.querySelector('.music-label');
    
    if (playing) {
        if (icon) icon.textContent = '⏸';
        if (label) label.textContent = 'Pausar música';
        btn.classList.add('playing');
    } else {
        if (icon) icon.textContent = '🎵';
        if (label) label.textContent = 'Tocar música';
        btn.classList.remove('playing');
    }
}

// ESTRELAS
function createStars() {
    const container = document.getElementById('stars');
    if (!container) return;
    const count = window.innerWidth < 600 ? 80 : 150;
    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = Math.random() * 2.5 + 0.5;
        star.style.cssText = `width:${size}px;height:${size}px;top:${Math.random()*100}%;left:${Math.random()*100}%;--dur:${(Math.random()*4+2).toFixed(1)}s;--delay:-${(Math.random()*5).toFixed(1)}s;`;
        container.appendChild(star);
    }
}

// CORAÇÕES
const HEARTS = ['❤️', '💕', '💖', '💗', '💓', '💝', '💘', '🌹', '✨', '🌸'];

function createHeart() {
    const container = document.getElementById('particles');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'heart';
    el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
    const dur = (Math.random() * 5 + 6).toFixed(1);
    el.style.cssText = `left:${Math.random()*100}%;font-size:${(Math.random()*20+14)}px;--dur:${dur}s;--delay:0s;`;
    container.appendChild(el);
    setTimeout(() => el.remove(), parseFloat(dur) * 1000 + 200);
}

// DATA
function showCurrentDate() {
    const el = document.getElementById('currentDate');
    if (!el) return;
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    el.innerHTML = `📅 ${new Date().toLocaleDateString('pt-BR', opts)} 📅`;
}

// CONTADOR
function updateCounter() {
    const diff = Date.now() - startDate.getTime();
    if (diff < 0) return;
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    
    document.getElementById('days').textContent = String(d).padStart(3, '0');
    document.getElementById('hours').textContent = String(h).padStart(2, '0');
    document.getElementById('minutes').textContent = String(m).padStart(2, '0');
    document.getElementById('seconds').textContent = String(s).padStart(2, '0');
}

// SLIDESHOW
async function loadFotosFromJSON() {
    try {
        const res = await fetch('fotos_list.json');
        if (!res.ok) throw new Error();
        const data = await res.json();
        FOTOS_LIST = Array.isArray(data.fotos) ? data.fotos : [];
        console.log(`✅ ${FOTOS_LIST.length} fotos carregadas`);
    } catch {
        FOTOS_LIST = [];
        console.log('⚠️ Nenhuma foto encontrada');
    }
    buildSlideshow();
}

function buildSlideshow() {
    const track = document.getElementById('slideTrack');
    const dots = document.getElementById('slideDots');
    if (!track || !dots) return;
    
    track.innerHTML = '';
    dots.innerHTML = '';
    
    if (!FOTOS_LIST.length) {
        track.innerHTML = '<div class="slide-empty">💝 Adicione suas fotos na pasta "fotos" 💝</div>';
        return;
    }
    
    FOTOS_LIST.forEach((foto, i) => {
        const slide = document.createElement('div');
        slide.className = 'slide' + (i === 0 ? ' active' : '');
        
        const img = document.createElement('img');
        img.src = `fotos/${foto}`;
        img.alt = `Momento especial ${i + 1}`;
        img.onerror = function() {
            this.src = 'https://placehold.co/800x600/c2185b/ffaac8?text=Foto+Não+Encontrada';
        };
        
        const caption = document.createElement('div');
        caption.className = 'slide-caption';
        caption.innerHTML = `<span>💝 Momento #${i + 1} 💝</span><small>${i + 1}/${FOTOS_LIST.length}</small>`;
        
        slide.appendChild(img);
        slide.appendChild(caption);
        track.appendChild(slide);
        
        const dot = document.createElement('button');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => {
            goToSlide(i);
            resetAutoPlay();
        });
        dots.appendChild(dot);
    });
    
    track.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
    });
    
    track.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 45) {
            if (dx < 0) nextSlide();
            else prevSlide();
            resetAutoPlay();
        }
    });
    
    startAutoPlay();
}

function getSlides() {
    return document.querySelectorAll('.slide');
}

function getAllDots() {
    return document.querySelectorAll('.dot');
}

function goToSlide(index) {
    const slides = getSlides();
    const allDots = getAllDots();
    if (!slides.length || index === currentSlide) return;
    
    slides[currentSlide].classList.remove('active');
    allDots[currentSlide]?.classList.remove('active');
    
    slides[index].classList.add('active');
    allDots[index]?.classList.add('active');
    
    currentSlide = index;
}

window.nextSlide = function() {
    const total = getSlides().length;
    if (!total) return;
    goToSlide((currentSlide + 1) % total);
};

window.prevSlide = function() {
    const total = getSlides().length;
    if (!total) return;
    goToSlide((currentSlide - 1 + total) % total);
};

function startAutoPlay() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        nextSlide();
    }, 5000);
}

function resetAutoPlay() {
    clearInterval(slideInterval);
    startAutoPlay();
}