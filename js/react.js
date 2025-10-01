'use strict';

// Array of bestsellers data with id, name, description, and image
const bestsellers = [
  { 
    id: 1, 
    name: 'Vase Collection', 
    description: 'A curated selection of our most popular artisanal vases.',
    image: 'img/bestsellers/Vase Collection.jpg' 
  },
  { 
    id: 2, 
    name: 'Glassware Collection', 
    description: 'An exquisite collection of handcrafted glassware for every occasion.',
    image: 'img/bestsellers/Glassware Collection.jpg'
  },
  { 
    id: 3, 
    name: 'Decor Collection', 
    description: 'Stunning art glass pieces to elevate any interior.',
    image: 'img/bestsellers/Decor Collection.jpg'
  }
];

// Bestsellers carousel component
function BestsellersCarousel() {
    // Tracks current slide index, starting at 1
    const [currentIndex, setCurrentIndex] = React.useState(1);
    // Manages transition state
    const [isTransitioning, setIsTransitioning] = React.useState(true);
    // Controls autoplay
    const [isAutoplayActive, setIsAutoplayActive] = React.useState(true);
    // Prevents multiple transitions
    const transitionBlockedRef = React.useRef(false);

    // Adds cloned slides for infinite looping
    const itemsToShow = React.useMemo(() => [
        bestsellers[bestsellers.length - 1],
        ...bestsellers, 
        bestsellers[0]
    ], []);

    // Moves carousel by direction (1 or -1)
    const advanceSlide = React.useCallback((direction) => {
        if (transitionBlockedRef.current) return;
        
        transitionBlockedRef.current = true;
        setCurrentIndex(prevIndex => prevIndex + direction);

        // Resets transition block after animation
        setTimeout(() => {
            transitionBlockedRef.current = false;
        }, 1200);

    }, []);

    // Autoplays slides every 4 seconds
    React.useEffect(() => {
        let interval = null;
        if (isAutoplayActive) {
            interval = setInterval(() => advanceSlide(1), 4000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isAutoplayActive, advanceSlide]);

    // Resets index for seamless looping
    React.useEffect(() => {
        if (currentIndex === itemsToShow.length - 1 || currentIndex === 0) {
            const timer = setTimeout(() => {
                setIsTransitioning(false);
                const newIndex = currentIndex === 0 ? itemsToShow.length - 2 : 1;
                setCurrentIndex(newIndex);
                
                setTimeout(() => {
                    setIsTransitioning(true);
                }, 50);

            }, 1200);
            return () => clearTimeout(timer);
        }
    }, [currentIndex, itemsToShow.length]);

    // Stops autoplay on user interaction
    const handleInteraction = () => {
        if (isAutoplayActive) {
            setIsAutoplayActive(false);
        }
    };

    // Moves to next slide
    const handleNextClick = () => {
        handleInteraction();
        advanceSlide(1);
    };

    // Moves to previous slide
    const handlePrevClick = () => {
        handleInteraction();
        advanceSlide(-1);
    };

    // Styles for carousel sliding
    const wrapperStyle = {
        display: 'flex',
        width: `${itemsToShow.length * 100}%`,
        transform: `translateX(-${(currentIndex / itemsToShow.length) * 100}%)`,
        transition: isTransitioning ? 'transform 1.2s cubic-bezier(0.77, 0, 0.175, 1)' : 'none'
    };

    // Renders carousel with slides and navigation
    return (
        React.createElement('div', { className: 'bestsellers-slider-container' },
            React.createElement('div', { style: wrapperStyle },
                itemsToShow.map((artwork, index) => (
                    React.createElement('div', { className: 'bestsellers-slide-item', key: index },
                        React.createElement('div', { className: 'bestsellers-card' },
                            React.createElement('img', { src: artwork.image, alt: artwork.name })
                        )
                    )
                ))
            ),
            React.createElement('button', { className: 'carousel-arrow prev', onClick: handlePrevClick, 'aria-label': 'Previous slide' }),
            React.createElement('button', { className: 'carousel-arrow next', onClick: handleNextClick, 'aria-label': 'Next slide' })
        )
    );
}

// Renders carousel into 'react-root' element
ReactDOM.render(React.createElement(BestsellersCarousel), document.getElementById('react-root'));
