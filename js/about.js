// Animate elements as they scroll into view
function initScrollAnimations() {
    gsap.utils.toArray('.animated-element').forEach(element => {
        gsap.fromTo(element, 
            { opacity: 0, y: 50 }, // Start state
            {
                opacity: 1,       // End state
                y: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%', // Trigger when 85% from top
                    toggleActions: 'play none none none'
                }
            }
        );
    });
}

// Main function to set up the about page
function initializeAboutPage() {
    gsap.registerPlugin(ScrollTrigger); // Register GSAP plugin
    
    // Call the global animation and tell it to run scroll animations when done
    initPageAnimations({ onComplete: initScrollAnimations });
}

// Run when the page is ready
document.addEventListener('DOMContentLoaded', initializeAboutPage);