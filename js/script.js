const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwLQzgp-Eroh-h_X5E9KkApvQHNrGir8C3IY0-rSq7GVj9mK8UCEXoJT_XItvPRUjyt/exec"; // User will replace this

document.addEventListener('DOMContentLoaded', () => {
    initProfile();
    loadProjects();
});

async function initProfile() {
    const ids = ['linkWa', 'linkTiktok', 'linkEmail', 'linkIg', 'linkFb', 'linkX', 'linkLinkedin', 'btnDownloadCv'];

    // Set initially as disabled until loaded
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('disabled');
    });

    if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
        console.warn("Apps Script URL belum diset. Menggunakan mode demonstrasi/dummy.");
        return; // Tetap biarkan disabled jika URL belum ada
    }

    try {
        const response = await fetch(APPS_SCRIPT_URL + "?action=getProfile", {
            method: 'GET'
        });

        const result = await response.json();

        if (result.status === 'success' && result.data) {
            const data = result.data;

            const updateLink = (id, url) => {
                const el = document.getElementById(id);
                if (el && url && url !== '') {
                    el.href = url;
                    el.classList.remove('disabled');
                }
                // Jika URL kosong, biarkan class 'disabled' tanpa menyembunyikannya
            };

            // Map data
            updateLink('linkWa', data.wa);
            updateLink('linkTiktok', data.tiktok);
            updateLink('linkEmail', data.email ? `mailto:${data.email}` : '');
            updateLink('linkIg', data.ig);
            updateLink('linkFb', data.fb);
            updateLink('linkX', data.x);
            updateLink('linkLinkedin', data.linkedin);
            updateLink('btnDownloadCv', data.cv);
        }
    } catch (error) {
        console.error("Gagal mengambil data profil:", error);
    }
}

async function loadProjects() {
    const track = document.getElementById('sliderTrack');
    if (!track) return;

    if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
        track.innerHTML = '<div style="text-align:center; width: 100%; color: #64748b; padding-top: 4rem;">Belum ada karya yang diunggah.</div>';
        return;
    }

    try {
        const response = await fetch(APPS_SCRIPT_URL + "?action=getProjects");
        const result = await response.json();
        
        if (result.status === 'success' && result.data && result.data.length > 0) {
            const projects = result.data.reverse(); // Terbaru di awal
            
            track.innerHTML = projects.map(proj => `
                <div class="card" data-link="${proj.link || ''}">
                    <div class="media-container">
                        <img src="${proj.image}" alt="${proj.name}" onerror="this.src='https://via.placeholder.com/800x600?text=Image+Error'">
                    </div>
                    <div class="card-info">
                        <h3 class="project-name">${proj.name}</h3>
                        <p class="project-tools">${proj.tools}</p>
                        <span class="project-type ${proj.type.toLowerCase() === 'tim' ? 'team' : 'independent'}">${proj.type}</span>
                    </div>
                </div>
            `).join('');

            initSlider();
        } else {
            track.innerHTML = '<div style="text-align:center; width: 100%; color: #64748b; padding-top: 4rem;">Belum ada karya yang diunggah.</div>';
        }
    } catch (error) {
        console.error("Gagal mengambil data karya:", error);
        track.innerHTML = '<div style="text-align:center; width: 100%; color: #ef4444; padding-top: 4rem;">Terjadi kesalahan saat memuat data karya.</div>';
    }
}

function initSlider() {
    const track = document.getElementById('sliderTrack');
    const container = document.getElementById('sliderContainer');
    const cards = Array.from(track.querySelectorAll('.card'));
    const N = cards.length;

    if (N === 0) return;

    let isDragging = false;
    let startX = 0;

    let vIndex = 0;
    let startVIndex = 0;
    let autoplayInterval = null;
    let animationFrame = null;
    let targetVIndex = 0;
    let isAnimating = false;

    // Fixed configuration
    const S = 0.85;
    const gap = 64;

    const getMetrics = () => {
        const isMobile = window.innerWidth <= 768;
        const maxShift = isMobile ? 60 : 100; // Y offset limit
        const cx = window.innerWidth / 2;

        let W = (cx - gap) / (0.5 + 0.3 * S);

        // Limits
        if (W < 300) W = 300;
        if (W > 550) W = 550;

        const pitch = W + gap;
        return { W, pitch, cx, maxShift };
    };

    function renderSlider() {
        const { W, pitch, maxShift } = getMetrics();

        cards.forEach((card, i) => {
            let rel = ((i - vIndex) % N + N) % N;
            if (rel > N / 2) rel -= N;

            const xPos = rel * pitch;

            const absRel = Math.abs(rel);
            let progress = absRel;
            if (progress > 1) progress = 1;

            const scale = 1 - progress * (1 - S);
            const opacity = 1 - progress * 0.7; // Drops to 30% opacity on sides

            // DIAGONAL LOGIC
            // Slide ganjil (vIndex genap, misal 0): rel=-1(kiri)->bawah, rel=1(kanan)->atas
            // Slide genap (vIndex ganjil, misal 1): rel=-1(kiri)->atas, rel=1(kanan)->bawah
            const slope = -Math.cos(vIndex * Math.PI);
            const yOffset = rel * maxShift * slope;

            card.style.width = `${W}px`;

            if (absRel < 0.5) {
                card.classList.add('focus');
                card.style.zIndex = 10;
            } else {
                card.classList.remove('focus');
                card.style.zIndex = Math.round(10 - absRel);
            }

            card.style.transform = `translate(calc(-50% + ${xPos}px), calc(-50% + ${yOffset}px)) scale(${scale})`;
            card.style.opacity = opacity;
        });
    }

    renderSlider();

    window.addEventListener('resize', renderSlider);

    function lerp(start, end, amt) {
        return (1 - amt) * start + amt * end;
    }

    function animate() {
        if (!isDragging && isAnimating) {
            vIndex = lerp(vIndex, targetVIndex, 0.08); // Smooth easing
            if (Math.abs(targetVIndex - vIndex) < 0.001) {
                vIndex = targetVIndex;
                isAnimating = false;
            }
            renderSlider();
        }
        animationFrame = requestAnimationFrame(animate);
    }
    animate();

    function goToIndex(index) {
        targetVIndex = index;
        isAnimating = true;
    }

    function startAutoplay() {
        stopAutoplay();
        autoplayInterval = setInterval(() => {
            if (!isDragging) {
                goToIndex(Math.round(targetVIndex) + 1);
            }
        }, 3000);
    }

    function stopAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
    }

    startAutoplay();

    container.addEventListener('mouseenter', stopAutoplay);
    container.addEventListener('mouseleave', () => {
        if (!isDragging) startAutoplay();
    });

    container.addEventListener('touchstart', touchStart, { passive: true });
    container.addEventListener('touchend', touchEnd);
    container.addEventListener('touchmove', touchMove, { passive: false });

    container.addEventListener('mousedown', touchStart);
    window.addEventListener('mouseup', touchEnd);
    container.addEventListener('mousemove', touchMove);

    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (track.dataset.wheeling) return;
        track.dataset.wheeling = 'true';
        setTimeout(() => {
            delete track.dataset.wheeling;
        }, 600);

        stopAutoplay();
        if (e.deltaY > 0 || e.deltaX > 0) {
            goToIndex(Math.round(targetVIndex) + 1);
        } else {
            goToIndex(Math.round(targetVIndex) - 1);
        }
    }, { passive: false });

    function touchStart(e) {
        if (e.target.tagName.toLowerCase() === 'img' || e.target.tagName.toLowerCase() === 'video') {
            if (e.target.closest('.card').classList.contains('focus')) return;
        }

        isDragging = true;
        isAnimating = false;
        startX = getPositionX(e);
        startVIndex = vIndex;
        stopAutoplay();
    }

    function touchEnd(e) {
        if (!isDragging) return;
        isDragging = false;

        const deltaV = vIndex - startVIndex;
        let snapIndex = Math.round(vIndex);

        if (deltaV > 0.15 && snapIndex === Math.round(startVIndex)) {
            snapIndex++;
        } else if (deltaV < -0.15 && snapIndex === Math.round(startVIndex)) {
            snapIndex--;
        }

        goToIndex(snapIndex);
        startAutoplay();
    }

    function touchMove(e) {
        if (!isDragging) return;
        e.preventDefault();

        const { pitch } = getMetrics();
        const currentPosition = getPositionX(e);
        const deltaX = currentPosition - startX;

        vIndex = startVIndex - (deltaX / pitch);
        renderSlider();
    }

    function getPositionX(event) {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    }

    cards.forEach((card) => {
        const media = card.querySelector('.media-container');
        media.addEventListener('click', () => {
            if (card.classList.contains('focus')) {
                const link = card.getAttribute('data-link');
                if (link) {
                    window.open(link, '_blank');
                } else {
                    const title = card.querySelector('.project-name').innerText;
                    if (window.showPopup) {
                        window.showPopup({ type: 'warning', title: 'Perhatian', message: `Tidak ada tautan untuk projek: ${title}` });
                    } else {
                        alert(`Tidak ada tautan untuk projek: ${title}`);
                    }
                }
            } else {
                const i = cards.indexOf(card);
                let rel = ((i - Math.round(vIndex)) % N + N) % N;
                if (rel > N / 2) rel -= N;
                goToIndex(Math.round(targetVIndex) + rel);
            }
        });
    });
}

// Custom Popup Helper
window.showPopup = function({ type = 'info', title = '', message = '', confirmText = 'OK', cancelText = null, onConfirm = null }) {
    let overlay = document.getElementById('customPopupOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'customPopupOverlay';
        overlay.className = 'custom-popup-overlay';
        document.body.appendChild(overlay);
    }
    
    let iconSvg = '';
    if (type === 'success') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    else if (type === 'error') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    else if (type === 'warning') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    else iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    let btnsHtml = '';
    if (cancelText) {
        btnsHtml += `<button class="custom-popup-btn secondary" id="customPopupCancelBtn">${cancelText}</button>`;
        btnsHtml += `<button class="custom-popup-btn ${type === 'warning' || type === 'error' ? 'danger' : 'primary'}" id="customPopupConfirmBtn">${confirmText}</button>`;
    } else {
        btnsHtml += `<button class="custom-popup-btn primary" id="customPopupConfirmBtn">${confirmText}</button>`;
    }

    overlay.innerHTML = `
        <div class="custom-popup-box">
            <div class="custom-popup-icon ${type}">${iconSvg}</div>
            <h3 class="custom-popup-title">${title}</h3>
            <p class="custom-popup-message">${message}</p>
            <div class="custom-popup-actions">${btnsHtml}</div>
        </div>
    `;

    void overlay.offsetWidth;
    overlay.classList.add('active');

    const closePopup = () => overlay.classList.remove('active');

    document.getElementById('customPopupConfirmBtn').addEventListener('click', () => {
        closePopup();
        if (onConfirm) onConfirm();
    });

    if (cancelText) {
        document.getElementById('customPopupCancelBtn').addEventListener('click', closePopup);
    }
};