// js/story.js - Logic for the interactive story on story.html
// Handles scene navigation and custom audio playback.

document.addEventListener('DOMContentLoaded', () => {

    const storyContainer = document.getElementById('story-container');
    if (!storyContainer) return; // Exit if not on the story page

    const scenes = document.querySelectorAll('.story-scene');
    const prevBtn = document.getElementById('prevSceneBtn');
    const nextBtn = document.getElementById('nextSceneBtn');
    const sceneIndicator = document.getElementById('sceneIndicator');
    
    // Create a single audio element to be reused for all scenes
    const audioPlayer = new Audio();
    let currentPlayingButton = null;

    let currentSceneIndex = 0;

    /**
     * Shows the specified scene and resets UI elements.
     * @param {number} index The index of the scene to show.
     */
    function showScene(index) {
        // Stop any playing audio when changing scenes
        stopAudio();

        scenes.forEach((scene, i) => {
            scene.classList.toggle('active', i === index);
        });

        sceneIndicator.textContent = `Scene ${index + 1} of ${scenes.length}`;
        prevBtn.disabled = (index === 0);
        nextBtn.disabled = (index === scenes.length - 1);
    }

    /**
     * Stops the audio player and resets the UI of the button that was playing.
     */
    function stopAudio() {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        if (currentPlayingButton) {
            currentPlayingButton.innerHTML = `<span class="play-icon">▶</span><span class="pause-icon" hidden>❚❚</span> Play`;
            currentPlayingButton.classList.remove('playing');
            currentPlayingButton = null;
        }
    }

    // Use event delegation to handle clicks on play buttons
    storyContainer.addEventListener('click', (e) => {
        const playButton = e.target.closest('.play-audio-btn');
        if (!playButton) return;

        const audioSrc = playButton.dataset.audioSrc;
        
        // If this button is already playing, stop it
        if (currentPlayingButton === playButton) {
            stopAudio();
        } else {
            // If another button is playing, stop it first
            if (currentPlayingButton) {
                stopAudio();
            }
            // Start playing the new audio
            currentPlayingButton = playButton;
            audioPlayer.src = audioSrc;
            audioPlayer.play();
            playButton.innerHTML = `<span class="play-icon" hidden>▶</span><span class="pause-icon">❚❚</span> Pause`;
            playButton.classList.add('playing');
        }
    });

    // When the audio finishes playing naturally, reset the button
    audioPlayer.addEventListener('ended', () => {
        stopAudio();
    });
    
    // Event listeners for scene navigation
    nextBtn.addEventListener('click', () => {
        if (currentSceneIndex < scenes.length - 1) {
            currentSceneIndex++;
            showScene(currentSceneIndex);
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentSceneIndex > 0) {
            currentSceneIndex--;
            showScene(currentSceneIndex);
        }
    });

    // Initial call to set up the first scene
    showScene(currentSceneIndex);
});