// Animates homepage hero title and section titles
function initHomepageAnimations() {
    if (document.querySelector('.hero-title')) {
        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
        heroTl.fromTo('.hero-title .char', { y: '100%', opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 1.5 })
              .fromTo('.cs-button-solid', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, "-=1.0");
    }
    gsap.utils.toArray('.section-title[data-splitting], .artisan-title[data-splitting], #store-feature h2[data-splitting]').forEach(title => {
        gsap.from(title.querySelectorAll('.char'), {
            scrollTrigger: {
                trigger: title,
                start: "top 85%",
                toggleActions: "play none none none"
            },
            y: 15,
            opacity: 0,
            stagger: 0.05,
            duration: 0.8,
            ease: "power2.out"
        });
    });
}

// Sets up artisan gallery with image slideshow
function initArtisanGallery() {
    const artisanGallery = document.querySelector('.artwork-gallery');
    if (artisanGallery) {
        const galleryImages = [
            'img/bowls/Oceanic Opalescence.png',
            'img/bowls/Ember Patina.jpg',
            'img/candle holders/River Stone.jpg'
        ];
        const imageElement = document.getElementById('gallery-image');
        const prevButton = document.getElementById('gallery-prev-btn');
        const nextButton = document.getElementById('gallery-next-btn');
        let currentIndex = 0;
        function updateImage() {
            if(imageElement) {
                imageElement.src = galleryImages[currentIndex];
            }
        }
        nextButton?.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % galleryImages.length;
            updateImage();
        });
        prevButton?.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
            updateImage();
        });
        updateImage();
    }
}

// Creates a scroll-triggered zoom-in animation for the map
function initMapScrollAnimation() {
    const mapWrapper = document.querySelector('.map-wrapper');
    if (mapWrapper) {
        gsap.from(mapWrapper, {
            scrollTrigger: {
                trigger: mapWrapper,
                start: "top 85%", // Starts animation when 85% of the element is in view
                toggleActions: "play none none none"
            },
            scale: 0.9, // Starts at 90% of its size
            opacity: 0, // Starts fully transparent
            duration: 1.2,
            ease: "power3.out"
        });
    }
}

// Initializes homepage functionality
function initializeMainPage() {
    gsap.registerPlugin(ScrollTrigger);
    Splitting();
    AOS.init({ duration: 1000, once: true, offset: 100 });

    initPageAnimations({ onComplete: initHomepageAnimations });
    initArtisanGallery();
    initMapScrollAnimation();
}

// Runs initialization on DOM load
document.addEventListener('DOMContentLoaded', initializeMainPage);