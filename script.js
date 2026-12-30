// script.js - Portfolio Interactive System

// 1. Instantly initialize Ambient Live Background Canvas with 0ms waiting time
if (document.readyState !== 'loading') {
    initLiveCanvas();
} else {
    document.addEventListener('DOMContentLoaded', initLiveCanvas);
}

document.addEventListener('DOMContentLoaded', () => {
    // Ensure canvas is active
    initLiveCanvas();

    // Initialize navigation enhancements and back-to-top button
    initNavigation();
    initBackToTop();

    // Interaction Bubble Glow Effect
    const cursorGlow = document.createElement('div');
    cursorGlow.classList.add('cursor-glow');
    document.body.appendChild(cursorGlow);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;

    // Smooth follow using requestAnimationFrame and linear interpolation (Lerp)
    function animateGlow() {
        glowX += (mouseX - glowX) * 0.22; 
        glowY += (mouseY - glowY) * 0.22;
        
        cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
        requestAnimationFrame(animateGlow);
    }
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    // Only run glow on non-touch devices
    if (window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        animateGlow();
    } else {
        cursorGlow.style.display = 'none';
    }

    // Fluid Scroll Reveal Observer (reveals once cleanly without jitter when scrolling back up)
    const revealOptions = {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    document.querySelectorAll('.reveal').forEach((el) => {
        revealObserver.observe(el);
    });
});

// Smooth Navigation, Scroll Progress, Active Section Highlight & Mobile Menu
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navProgress = document.getElementById('navProgress');
    const navLinksContainer = document.getElementById('navLinks');
    const mobileToggle = document.getElementById('mobileNavToggle');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section[id]');

    // Smooth scrolling for anchor links with fixed navbar offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;

            e.preventDefault();
            const navHeight = navbar ? navbar.offsetHeight : 76;
            const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - (targetId === '#hero' ? 0 : navHeight - 8);

            window.scrollTo({
                top: Math.max(0, targetTop),
                behavior: 'smooth'
            });

            // Close mobile drawer if open
            if (navLinksContainer && navLinksContainer.classList.contains('mobile-open')) {
                navLinksContainer.classList.remove('mobile-open');
                if (mobileToggle) {
                    mobileToggle.classList.remove('open');
                    mobileToggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });

    // Mobile drawer toggle
    if (mobileToggle && navLinksContainer) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navLinksContainer.classList.toggle('mobile-open');
            mobileToggle.classList.toggle('open', isOpen);
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', (e) => {
            if (navLinksContainer.classList.contains('mobile-open') && !navLinksContainer.contains(e.target) && !mobileToggle.contains(e.target)) {
                navLinksContainer.classList.remove('mobile-open');
                mobileToggle.classList.remove('open');
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Scroll progress bar + navbar scrolled state + active nav highlight
    let ticking = false;
    function updateScrollUI() {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

        if (navProgress) {
            navProgress.style.width = `${progress}%`;
        }
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 30);
        }

        // Active section tracking
        let activeId = '';
        const offset = (navbar ? navbar.offsetHeight : 80) + 120;
        sections.forEach(sec => {
            if (scrollY >= sec.offsetTop - offset) {
                activeId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${activeId}`);
        });

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateScrollUI);
            ticking = true;
        }
    }, { passive: true });

    updateScrollUI();
}

// Smooth Back to Top Button
function initBackToTop() {
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 420);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Live Canvas Ambient Constellation System
function initLiveCanvas() {
    const canvas = document.getElementById('live-bg-canvas');
    if (!canvas || canvas.dataset.initialized === 'true') return;
    canvas.dataset.initialized = 'true';
    
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const numParticles = Math.min(Math.floor((width * height) / 16000), 65);
    const particles = [];
    
    // Smooth twilight gradient theme particle colors
    const particleColors = [
        'rgba(183, 148, 255, ', // Luminous Lavender
        'rgba(125, 211, 252, ', // Soft Sky Cyan
        'rgba(167, 139, 250, ', // Twilight Indigo
        'rgba(216, 180, 254, '  // Muted Lilac
    ];

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 1.8 + 0.8;
            this.alpha = Math.random() * 0.4 + 0.2;
            this.colorIdx = Math.floor(Math.random() * particleColors.length);
        }

        update(mouseX, mouseY) {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // Subtle cursor interaction
            const dx = mouseX - this.x;
            const dy = mouseY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                const angle = Math.atan2(dy, dx);
                const force = (120 - dist) / 120;
                this.x -= Math.cos(angle) * force * 1.0;
                this.y -= Math.sin(angle) * force * 1.0;
            }
        }

        draw() {
            const colorPrefix = particleColors[this.colorIdx];
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = colorPrefix + this.alpha + ')';
            ctx.fill();
        }
    }

    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }

    let mouseX = -1000;
    let mouseY = -1000;
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function loop() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update(mouseX, mouseY);
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const alpha = (1 - dist / 120) * 0.15;
                    ctx.strokeStyle = particleColors[0] + alpha + ')';
                    ctx.lineWidth = 0.65;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(loop);
    }

    // Paint initial frame synchronously for 0ms instant display
    loop();
}

// Modal specific logic
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => modal.classList.add('show'));
    }
}

function hideModalElement(modal) {
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => {
        if (!modal.classList.contains('show')) {
            modal.style.display = 'none';
        }
    }, 400);
}

function closeModal(event, modalId) {
    const modal = document.getElementById(modalId);
    if (event.target === modal || event.target.classList.contains('close-btn')) {
        hideModalElement(modal);
    }
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.show').forEach(hideModalElement);
    }
});

// Gallery scrolling logic
function scrollGallery(direction, btnElement) {
    const wrapper = btnElement.closest('.gallery-wrapper');
    const gallery = wrapper.querySelector('.modal-gallery');
    
    const imgWidth = gallery.querySelector('img').clientWidth;
    const gap = 20;
    const scrollAmount = (imgWidth + gap) * direction;
    
    gallery.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
    });
}

