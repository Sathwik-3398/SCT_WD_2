/* ============================================
   MODERN STOPWATCH - JAVASCRIPT
   SkillCraft Technology Task 02
   
   This script manages the stopwatch functionality including
   start, pause, reset, and lap recording with proper timing logic.
   ============================================ */

// ============= GLOBAL VARIABLES =============

/** @type {number} - Stores the interval ID for the running stopwatch */
let intervalId = null;

/** @type {number} - Elapsed time in milliseconds */
let elapsedTime = 0;

/** @type {boolean} - Indicates if stopwatch is currently running */
let isRunning = false;

/** @type {Array<string>} - Array to store all recorded lap times */
let laps = [];

/** @type {number} - Timestamp when stopwatch was started (for accurate timing) */
let startTime = 0;

/** @type {number} - Time accumulated before pause (for resuming) */
let pausedTime = 0;

/* ============= TIME FORMATTING FUNCTIONS ============= */

/**
 * Converts milliseconds to time format object
 * @param {number} ms - Time in milliseconds
 * @returns {Object} - Object with hours, minutes, seconds, milliseconds
 */
function getTimeComponents(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10); // Convert to centiseconds

    return {
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
        milliseconds: String(milliseconds).padStart(2, '0')
    };
}

/**
 * Formats time components into displayable string
 * @param {Object} time - Time components object
 * @returns {string} - Formatted time string (HH:MM:SS:MS)
 */
function formatTime(time) {
    return `${time.hours} : ${time.minutes} : ${time.seconds} : ${time.milliseconds}`;
}

/**
 * Updates the display with current time
 * @param {number} ms - Time in milliseconds
 */
function updateDisplay(ms) {
    const time = getTimeComponents(ms);
    document.getElementById('hours').textContent = time.hours;
    document.getElementById('minutes').textContent = time.minutes;
    document.getElementById('seconds').textContent = time.seconds;
    document.getElementById('milliseconds').textContent = time.milliseconds;
}

/* ============= STOPWATCH CONTROL FUNCTIONS ============= */

/**
 * Starts the stopwatch
 * Prevents multiple intervals from running simultaneously
 * Updates the display every 10ms for smooth animation
 */
function startStopwatch() {
    // Prevent starting if already running
    if (isRunning) return;

    isRunning = true;
    startTime = Date.now();

    // Disable start button, enable pause and lap buttons
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.getElementById('lapBtn').disabled = false;

    /**
     * Main interval loop that updates stopwatch every 10ms
     * Uses Date.now() for accurate timing independent of system load
     */
    intervalId = setInterval(() => {
        const currentTime = Date.now();
        elapsedTime = pausedTime + (currentTime - startTime);
        updateDisplay(elapsedTime);
    }, 10);
}

/**
 * Pauses the stopwatch
 * Preserves the current time for resuming
 * Stops the interval to freeze the display
 */
function pauseStopwatch() {
    // Only pause if running
    if (!isRunning) return;

    isRunning = false;
    pausedTime = elapsedTime;

    // Clear the interval to stop updating
    clearInterval(intervalId);
    intervalId = null;

    // Update button states
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
}

/**
 * Resets the stopwatch to 00:00:00:00
 * Clears all laps and stops if running
 * Returns all UI elements to initial state
 */
function resetStopwatch() {
    // Stop the interval if running
    if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
    }

    // Reset all timing variables
    elapsedTime = 0;
    pausedTime = 0;
    isRunning = false;
    laps = [];

    // Update display to zero
    updateDisplay(0);

    // Clear all UI elements
    document.getElementById('lapBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('lap-count').textContent = 'Laps: 0';

    // Clear laps display
    const lapsContainer = document.getElementById('lapsContainer');
    lapsContainer.innerHTML = '<p class="no-laps">No laps recorded yet. Start the stopwatch and click LAP to record times!</p>';
}

/**
 * Records the current stopwatch time as a lap
 * Adds lap time to array and displays it
 * Lap number increments automatically
 */
function recordLap() {
    // Only record lap if stopwatch is running
    if (!isRunning) return;

    // Get current time and format it
    const time = getTimeComponents(elapsedTime);
    const lapTimeString = formatTime(time);

    // Add to laps array
    laps.push(lapTimeString);
    const lapNumber = laps.length;

    // Update lap counter display
    document.getElementById('lap-count').textContent = `Laps: ${lapNumber}`;

    // Create and display lap item
    displayLap(lapNumber, lapTimeString);
}

/**
 * Displays a single lap in the laps container
 * Creates animated lap item element
 * @param {number} lapNumber - Sequential lap number
 * @param {string} lapTime - Formatted lap time string
 */
function displayLap(lapNumber, lapTime) {
    const lapsContainer = document.getElementById('lapsContainer');

    // Remove "no laps" message if it exists
    const noLapsMsg = lapsContainer.querySelector('.no-laps');
    if (noLapsMsg) {
        noLapsMsg.remove();
    }

    // Create lap item element
    const lapItem = document.createElement('div');
    lapItem.className = 'lap-item';

    // Create lap number element
    const lapNumberSpan = document.createElement('span');
    lapNumberSpan.className = 'lap-number';
    lapNumberSpan.textContent = `LAP ${lapNumber}`;

    // Create lap time element
    const lapTimeSpan = document.createElement('span');
    lapTimeSpan.className = 'lap-time';
    lapTimeSpan.textContent = lapTime;

    // Append to lap item
    lapItem.appendChild(lapNumberSpan);
    lapItem.appendChild(lapTimeSpan);

    // Add to container
    lapsContainer.appendChild(lapItem);

    // Auto-scroll to latest lap
    lapsContainer.scrollTop = lapsContainer.scrollHeight;
}

/* ============= EVENT LISTENERS & INITIALIZATION ============= */

/**
 * Initialize on DOM ready
 * Add keyboard support for accessibility
 */
document.addEventListener('DOMContentLoaded', () => {
    // Display initial time
    updateDisplay(0);

    // Keyboard support
    document.addEventListener('keydown', (event) => {
        switch(event.code) {
            case 'Space':
                // Spacebar starts/pauses stopwatch
                event.preventDefault();
                if (document.getElementById('startBtn').disabled === false) {
                    startStopwatch();
                } else if (document.getElementById('pauseBtn').disabled === false) {
                    pauseStopwatch();
                }
                break;
            case 'KeyL':
                // 'L' key records a lap
                if (!document.getElementById('lapBtn').disabled) {
                    recordLap();
                }
                break;
            case 'KeyR':
                // 'R' key resets stopwatch
                resetStopwatch();
                break;
        }
    });

    console.log('✓ Stopwatch initialized successfully');
    console.log('Keyboard shortcuts: Space (Start/Pause), L (Lap), R (Reset)');
});

/* ============= UTILITY FUNCTIONS ============= */

/**
 * Gets all recorded lap times
 * @returns {Array} - Array of lap time strings
 */
function getLaps() {
    return [...laps];
}

/**
 * Gets the total number of laps recorded
 * @returns {number} - Number of laps
 */
function getTotalLaps() {
    return laps.length;
}

/**
 * Checks if stopwatch is currently running
 * @returns {boolean} - Running state
 */
function getIsRunning() {
    return isRunning;
}

/**
 * Gets the current elapsed time in milliseconds
 * @returns {number} - Elapsed time
 */
function getElapsedTime() {
    return elapsedTime;
}

/* ============= COMMENTS SUMMARY ============= */

/*
 * KEY FEATURES IMPLEMENTED:
 * 
 * 1. START BUTTON
 *    - Initiates the stopwatch timer
 *    - Uses setInterval with 10ms precision for smooth display
 *    - Prevents multiple intervals from running simultaneously
 *    - Updates buttons state (disables start, enables pause/lap)
 * 
 * 2. PAUSE BUTTON
 *    - Pauses the stopwatch at current time
 *    - Stores elapsed time for resuming
 *    - Clears the interval to freeze display
 *    - Allows resuming from same point
 * 
 * 3. RESET BUTTON
 *    - Resets time display to 00:00:00:00
 *    - Clears all recorded laps
 *    - Stops any running interval
 *    - Resets button states
 * 
 * 4. LAP BUTTON
 *    - Records current stopwatch time
 *    - Stores lap in array
 *    - Displays lap with number and time
 *    - Auto-scrolls to latest lap
 *    - Updates lap counter
 * 
 * 5. TIME FORMATTING
 *    - Converts milliseconds to HH:MM:SS:MS format
 *    - Pads numbers with leading zeros
 *    - Uses centiseconds (10ms intervals) for milliseconds display
 * 
 * 6. DISPLAY UPDATE
 *    - Updates every 10ms for smooth animation
 *    - Uses Date.now() for system-independent timing
 *    - Maintains accuracy across pause/resume
 * 
 * 7. KEYBOARD SHORTCUTS
 *    - Space: Start/Pause
 *    - L: Record Lap
 *    - R: Reset
 * 
 * 8. BUTTON STATE MANAGEMENT
 *    - Prevents invalid operations (pause when not running, etc.)
 *    - Uses disabled attribute for visual feedback
 *    - Ensures only one interval runs at a time
 */
