// src/modules/ui/ImageLazyLoader.js

let observer;

const observerOptions = {
    root: null, // observes intersections relative to the viewport
    rootMargin: '0px',
    threshold: 0.1 // trigger when 10% of the item is visible
};

function handleIntersection(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const lazyImage = entry.target;
            lazyImage.src = lazyImage.dataset.src;
            lazyImage.classList.remove('lazy-load');
            observer.unobserve(lazyImage);
        }
    });
}

/**
 * Initializes the Intersection Observer to lazy-load images.
 * Should be called once when the application starts.
 */
export function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(handleIntersection, observerOptions);
    } else {
        // Fallback for older browsers: load all images immediately.
        console.warn("IntersectionObserver not supported. Lazy loading disabled.");
        const lazyImages = document.querySelectorAll('.lazy-load');
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.classList.remove('lazy-load');
        });
    }
}

/**
 * Observes all images with the .lazy-load class within a given container.
 * Should be called every time new images are added to the DOM.
 * @param {HTMLElement} container - The parent element containing the images to observe.
 */
export function observeLazyImages(container) {
    if (!observer || !container) return;
    const images = container.querySelectorAll('.lazy-load');
    images.forEach(img => observer.observe(img));
}
