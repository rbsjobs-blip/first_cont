// js/common.js - Shared JavaScript for all pages.
// Handles mobile navigation toggle and high-contrast mode.

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Mobile Navigation Toggle Logic
    const navToggle = document.getElementById('navToggle');
    const primaryNav = document.getElementById('primaryNav');

    if (navToggle && primaryNav) {
        navToggle.addEventListener('click', () => {
            const isVisible = primaryNav.getAttribute('data-visible') === 'true';
            primaryNav.setAttribute('data-visible', String(!isVisible));
            navToggle.setAttribute('aria-expanded', String(!isVisible));
        });
    }

    // 2. High-Contrast Mode Logic
    const contrastToggle = document.getElementById('contrastToggle');
    const body = document.body;
    const storageKey = 'highContrastMode';

    /**
     * Applies the theme based on localStorage value on page load.
     */
    function applySavedTheme() {
        const savedMode = localStorage.getItem(storageKey);
        if (savedMode === 'true') {
            body.classList.add('high-contrast');
        } else {
            body.classList.remove('high-contrast');
        }
    }

    if (contrastToggle) {
        contrastToggle.addEventListener('click', () => {
            const isHighContrast = body.classList.toggle('high-contrast');
            localStorage.setItem(storageKey, isHighContrast);
        });
    }

    // Apply the theme as soon as the DOM is ready
    applySavedTheme();
});