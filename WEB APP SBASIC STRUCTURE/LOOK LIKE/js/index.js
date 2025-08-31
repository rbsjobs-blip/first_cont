// js/index.js - Page-specific script for the vocabulary page (index.html).
// Adds a highlight effect to the image containers.

document.addEventListener('DOMContentLoaded', () => {
    const imageContainers = document.querySelectorAll('.image-container');

    imageContainers.forEach(container => {
        // Function to handle both click and Enter key press for accessibility
        const handleInteraction = () => {
            // Remove highlight from any other container first
            imageContainers.forEach(c => c.classList.remove('highlight'));

            // Add highlight to the current one
            container.classList.add('highlight');

            // Remove the highlight after a short period
            setTimeout(() => {
                container.classList.remove('highlight');
            }, 1200);
        };
        
        container.addEventListener('click', handleInteraction);
        
        container.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleInteraction();
            }
        });
    });
});