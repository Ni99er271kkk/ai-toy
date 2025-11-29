// ============================================
// JUCĂRIA AI - PROTOTIP JAVASCRIPT
// ============================================

// Screen Management
let currentScreen = 'home-screen';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Start directly with home screen (list of actions)
    showScreen('home-screen');
    
    // Initialize chat input enter key
    const chatInput = document.getElementById('chat-input');
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    // Initialize LED color picker
    initializeLEDControls();
    
    // Initialize breathing exercise
    initializeBreathing();
});

// ============================================
// SCREEN NAVIGATION
// ============================================

function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        currentScreen = screenId;
        
        // Show/hide tab bar based on screen
        toggleTabBar(screenId);
        
        // Update tab bar active state
        updateTabBar(screenId);
    }
}

function toggleTabBar(screenId) {
    const tabBar = document.querySelector('.tab-bar');
    if (!tabBar) return;
    
    // Hide tab bar on onboarding and bluetooth screens
    if (screenId === 'onboarding-screen' || screenId === 'bluetooth-screen') {
        tabBar.style.display = 'none';
    } else {
        tabBar.style.display = 'flex';
    }
}

function updateTabBar(screenId) {
    const tabItems = document.querySelectorAll('.tab-item');
    tabItems.forEach(tab => {
        tab.classList.remove('active');
    });
    
    if (screenId === 'home-screen') {
        tabItems[0]?.classList.add('active');
    } else if (screenId === 'chat-screen') {
        tabItems[1]?.classList.add('active');
    } else if (screenId === 'settings-screen') {
        tabItems[2]?.classList.add('active');
    }
}

// ============================================
// BLUETOOTH CONNECTION
// ============================================

function connectDevice() {
    const statusAlert = document.getElementById('connection-status');
    const deviceCard = document.querySelector('.device-card');
    
    // Simulate connection
    deviceCard.style.opacity = '0.5';
    deviceCard.style.pointerEvents = 'none';
    
    setTimeout(() => {
        statusAlert.classList.remove('d-none');
        statusAlert.style.animation = 'fadeIn 0.3s ease';
        
        setTimeout(() => {
            showScreen('home-screen');
        }, 1500);
    }, 1000);
}

function disconnectDevice() {
    if (confirm('Ești sigur că vrei să deconectezi dispozitivul?')) {
        showScreen('bluetooth-screen');
        document.getElementById('connection-status').classList.add('d-none');
        const deviceCard = document.querySelector('.device-card');
        if (deviceCard) {
            deviceCard.style.opacity = '1';
            deviceCard.style.pointerEvents = 'auto';
        }
    }
}

// ============================================
// LED CONTROLS
// ============================================

let ledAnimationInterval = null;
let currentLEDColor = '#6B9BD1';

function initializeLEDControls() {
    const colorOptions = document.querySelectorAll('.color-option');
    const customColor = document.getElementById('custom-color');
    const rhythmSlider = document.getElementById('led-rhythm');
    
    // Color options click
    colorOptions.forEach(option => {
        option.addEventListener('click', function() {
            colorOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            currentLEDColor = this.dataset.color;
            updateLEDPreview();
        });
    });
    
    // Custom color picker
    if (customColor) {
        customColor.addEventListener('input', function() {
            currentLEDColor = this.value;
            colorOptions.forEach(opt => opt.classList.remove('active'));
            updateLEDPreview();
        });
    }
    
    // Rhythm slider
    if (rhythmSlider) {
        rhythmSlider.addEventListener('input', function() {
            if (ledAnimationInterval) {
                updateLEDAnimation();
            }
        });
    }
}

function updateLEDPreview() {
    const leds = document.querySelectorAll('.led-preview-led');
    leds.forEach(led => {
        led.style.background = currentLEDColor;
        led.style.boxShadow = `0 0 20px ${currentLEDColor}80`;
    });
}

function applyLEDSettings() {
    const rhythm = document.getElementById('led-rhythm').value;
    const speed = 3000 - (rhythm * 250); // Convert to milliseconds (3000ms to 500ms)
    
    // Start LED animation
    startLEDAnimation(speed);
    
    // Show success message
    showToast('Setările LED au fost aplicate!', 'success');
}

function startLEDAnimation(speed) {
    if (ledAnimationInterval) {
        clearInterval(ledAnimationInterval);
    }
    
    const leds = document.querySelectorAll('.led-preview-led');
    let currentIndex = 0;
    
    ledAnimationInterval = setInterval(() => {
        leds.forEach((led, index) => {
            if (index === currentIndex) {
                led.style.opacity = '1';
                led.style.transform = 'scale(1.2)';
            } else {
                led.style.opacity = '0.5';
                led.style.transform = 'scale(1)';
            }
        });
        
        currentIndex = (currentIndex + 1) % leds.length;
    }, speed / leds.length);
}

function stopLED() {
    if (ledAnimationInterval) {
        clearInterval(ledAnimationInterval);
        ledAnimationInterval = null;
    }
    
    const leds = document.querySelectorAll('.led-preview-led');
    leds.forEach(led => {
        led.style.opacity = '0.3';
        led.style.transform = 'scale(1)';
    });
    
    showToast('LED-urile au fost oprite', 'info');
}

function updateLEDAnimation() {
    if (ledAnimationInterval) {
        const rhythm = document.getElementById('led-rhythm').value;
        const speed = 3000 - (rhythm * 250);
        startLEDAnimation(speed);
    }
}

// ============================================
// CHAT AI
// ============================================

const aiResponses = [
    "Înțeleg. Vrei să vorbim despre asta?",
    "Mulțumesc că îmi spui. Cum te ajută asta să te simți?",
    "Ești curajos că împărtășești asta. Ce te-ar ajuta acum?",
    "Înțeleg sentimentele tale. Vrei să încercăm un exercițiu de respirație?",
    "Mulțumesc pentru încredere. Să vorbim despre ce te face să te simți mai bine.",
    "Ești important și sentimentele tale sunt valide. Ce te-ar ajuta acum?",
    "Înțeleg. Vrei să ascultăm o muzică liniștitoare sau o poveste?"
];

function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Simulate AI thinking
    setTimeout(() => {
        const response = aiResponses[Math.floor(Math.random() * aiResponses.length)];
        addChatMessage(response, 'ai');
    }, 1000);
}

function addChatMessage(text, type) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    if (type === 'ai') {
        contentDiv.innerHTML = `<i class="fas fa-robot me-2"></i>${text}`;
    } else {
        contentDiv.textContent = text;
    }
    
    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function voiceInput() {
    showToast('Funcția de voice input va fi disponibilă în versiunea finală', 'info');
}

// ============================================
// BREATHING EXERCISE
// ============================================

let breathingInterval = null;
let breathingState = 'idle'; // idle, breathing, paused
let breathingCycle = 0;
let breathingMaxCycles = 10;

function initializeBreathing() {
    // Breathing circle is already in HTML
}

function startBreathing() {
    if (breathingState === 'breathing') return;
    
    breathingState = 'breathing';
    const circle = document.getElementById('breathing-circle');
    const text = document.getElementById('breathing-text');
    const startBtn = document.getElementById('breathing-start-btn');
    const pauseBtn = document.getElementById('breathing-pause-btn');
    const stopBtn = document.getElementById('breathing-stop-btn');
    
    startBtn.classList.add('d-none');
    pauseBtn.classList.remove('d-none');
    stopBtn.classList.remove('d-none');
    
    // Breathing cycle: 4s inhale, 6s exhale
    let isInhaling = true;
    let cycleTime = 0;
    
    breathingInterval = setInterval(() => {
        if (isInhaling) {
            circle.classList.add('expanding');
            circle.classList.remove('contracting');
            text.textContent = 'Inspiră...';
            cycleTime += 100;
            
            if (cycleTime >= 4000) {
                isInhaling = false;
                cycleTime = 0;
            }
        } else {
            circle.classList.remove('expanding');
            circle.classList.add('contracting');
            text.textContent = 'Expiră...';
            cycleTime += 100;
            
            if (cycleTime >= 6000) {
                isInhaling = true;
                cycleTime = 0;
                breathingCycle++;
                
                // Update progress
                const progress = (breathingCycle / breathingMaxCycles) * 100;
                document.getElementById('breathing-progress').style.width = progress + '%';
                document.getElementById('breathing-cycle').textContent = breathingCycle;
                
                if (breathingCycle >= breathingMaxCycles) {
                    stopBreathing();
                    showToast('Exercițiul de respirație s-a terminat!', 'success');
                }
            }
        }
    }, 100);
}

function pauseBreathing() {
    if (breathingState !== 'breathing') return;
    
    breathingState = 'paused';
    clearInterval(breathingInterval);
    
    const pauseBtn = document.getElementById('breathing-pause-btn');
    const startBtn = document.getElementById('breathing-start-btn');
    
    pauseBtn.classList.add('d-none');
    startBtn.classList.remove('d-none');
    startBtn.innerHTML = '<i class="fas fa-play me-2"></i>Continuă';
}

function stopBreathing() {
    breathingState = 'idle';
    clearInterval(breathingInterval);
    breathingCycle = 0;
    
    const circle = document.getElementById('breathing-circle');
    const text = document.getElementById('breathing-text');
    const startBtn = document.getElementById('breathing-start-btn');
    const pauseBtn = document.getElementById('breathing-pause-btn');
    const stopBtn = document.getElementById('breathing-stop-btn');
    
    circle.classList.remove('expanding', 'contracting');
    text.textContent = 'Gata de început';
    
    startBtn.classList.remove('d-none');
    startBtn.innerHTML = '<i class="fas fa-play me-2"></i>Începe';
    pauseBtn.classList.add('d-none');
    stopBtn.classList.add('d-none');
    
    document.getElementById('breathing-progress').style.width = '0%';
    document.getElementById('breathing-cycle').textContent = '0';
}

// ============================================
// STORIES & AFFIRMATIONS
// ============================================

const affirmations = [
    "Ești mai puternic decât crezi.",
    "Fiecare zi este o nouă oportunitate.",
    "Meriti să fii fericit și sănătos.",
    "Ești capabil să depășești orice provocare.",
    "Lumea este mai bună cu tine în ea.",
    "Ai valoare și importanță.",
    "Totul va fi bine.",
    "Ești iubit și apreciat."
];

function playStory(type) {
    const audioPlayer = document.getElementById('audio-player');
    const playBtn = document.getElementById('audio-play-btn');
    
    audioPlayer.classList.remove('d-none');
    
    // Simulate audio playback
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 2;
        if (progress > 100) {
            progress = 0;
        }
        document.getElementById('audio-progress').style.width = progress + '%';
    }, 200);
    
    showToast(`Redare: ${type === 'sleep' ? 'Povești de somn' : 'Povești motivante'}`, 'info');
}

function audioPlayPause() {
    const btn = document.getElementById('audio-play-btn');
    const icon = btn.querySelector('i');
    
    if (icon.classList.contains('fa-play')) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
        showToast('Redare audio', 'info');
    } else {
        icon.classList.remove('fa-pause');
        icon.classList.add('fa-play');
        showToast('Pauză audio', 'info');
    }
}

function audioPrevious() {
    showToast('Piesa anterioară', 'info');
}

function audioNext() {
    showToast('Piesa următoare', 'info');
}

function getAffirmation() {
    const affirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    addChatMessage(`✨ ${affirmation}`, 'ai');
    showScreen('chat-screen');
}

// ============================================
// LAMP CONTROL
// ============================================

let lampOn = false;
let lampIntensity = 50;
let lampColor = '#FFD93D';

function toggleLamp() {
    const toggle = document.getElementById('lamp-toggle');
    const lampIcon = document.getElementById('lamp-icon');
    
    lampOn = toggle.checked;
    
    if (lampOn) {
        lampIcon.classList.remove('off');
        lampIcon.style.color = lampColor;
        lampIcon.style.filter = `drop-shadow(0 0 ${lampIntensity}px ${lampColor})`;
        showToast('Lampa este pornită', 'success');
    } else {
        lampIcon.classList.add('off');
        showToast('Lampa este oprită', 'info');
    }
}

function updateLampIntensity() {
    const intensity = document.getElementById('lamp-intensity').value;
    lampIntensity = intensity;
    
    if (lampOn) {
        const lampIcon = document.getElementById('lamp-icon');
        lampIcon.style.filter = `drop-shadow(0 0 ${intensity}px ${lampColor})`;
    }
}

function setLampColor(color) {
    lampColor = color;
    const lampIcon = document.getElementById('lamp-icon');
    
    if (lampOn) {
        lampIcon.style.color = color;
        lampIcon.style.filter = `drop-shadow(0 0 ${lampIntensity}px ${color})`;
    }
    
    // Update active state
    document.querySelectorAll('.color-palette .color-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.color === color) {
            opt.classList.add('active');
        }
    });
}

function saveLampSettings() {
    const timer = document.querySelector('input[name="lamp-timer"]:checked').value;
    showToast(`Setările lămpii au fost salvate! Timer: ${timer === 'off' ? 'Off' : timer + ' min'}`, 'success');
}

// ============================================
// MUSIC PLAYER
// ============================================

let musicPlaying = false;
let currentMusic = 'rain';

const musicTracks = {
    waves: { title: 'Sunetul valurilor', subtitle: 'Ocean calm' },
    forest: { title: 'Pădure calmantă', subtitle: 'Natură relaxantă' },
    rain: { title: 'Sunetul naturii', subtitle: 'Ploaie ușoară' }
};

function selectMusic(track) {
    currentMusic = track;
    const trackInfo = musicTracks[track];
    
    document.getElementById('music-title').textContent = trackInfo.title;
    document.getElementById('music-subtitle').textContent = trackInfo.subtitle;
    
    showToast(`Selectat: ${trackInfo.title}`, 'info');
}

function musicPlayPause() {
    const btn = document.getElementById('music-play-btn');
    const icon = btn.querySelector('i');
    
    musicPlaying = !musicPlaying;
    
    if (musicPlaying) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
        startMusicProgress();
        showToast('Redare muzică', 'info');
    } else {
        icon.classList.remove('fa-pause');
        icon.classList.add('fa-play');
        showToast('Pauză muzică', 'info');
    }
}

function startMusicProgress() {
    if (!musicPlaying) return;
    
    let progress = 25; // Start at 2:34 / 10:00
    
    const progressInterval = setInterval(() => {
        if (!musicPlaying) {
            clearInterval(progressInterval);
            return;
        }
        
        progress += 0.5;
        if (progress > 100) {
            progress = 0;
        }
        
        document.getElementById('music-progress-bar').style.width = progress + '%';
    }, 100);
}

function musicPrevious() {
    showToast('Piesa anterioară', 'info');
}

function musicNext() {
    showToast('Piesa următoare', 'info');
}

// ============================================
// VOICE RECORDING
// ============================================

let recording = false;
let recordingInterval = null;
let recordingTime = 0;

function startRecording() {
    recording = true;
    recordingTime = 0;
    
    const recordBtn = document.getElementById('record-btn');
    const waveform = document.getElementById('waveform');
    const timer = document.getElementById('recording-timer');
    const controls = document.getElementById('recording-controls');
    
    recordBtn.classList.add('d-none');
    waveform.classList.remove('d-none');
    timer.classList.remove('d-none');
    controls.classList.remove('d-none');
    
    recordBtn.innerHTML = '<i class="fas fa-microphone me-2"></i>Înregistrare în curs...';
    
    // Update timer
    recordingInterval = setInterval(() => {
        recordingTime++;
        const minutes = Math.floor(recordingTime / 60);
        const seconds = recordingTime % 60;
        document.getElementById('timer-display').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
    
    showToast('Înregistrare începută', 'info');
}

function stopRecording() {
    recording = false;
    clearInterval(recordingInterval);
    
    const waveform = document.getElementById('waveform');
    const timer = document.getElementById('recording-timer');
    
    waveform.classList.add('d-none');
    timer.classList.add('d-none');
    
    showToast('Înregistrare oprită', 'info');
}

function playRecording() {
    showToast('Redare înregistrare', 'info');
}

function saveRecording() {
    if (recordingTime === 0) {
        showToast('Nu există înregistrare de salvat', 'error');
        return;
    }
    
    const recordBtn = document.getElementById('record-btn');
    const controls = document.getElementById('recording-controls');
    
    recordBtn.classList.remove('d-none');
    recordBtn.innerHTML = '<i class="fas fa-microphone me-2"></i>Începe înregistrarea';
    controls.classList.add('d-none');
    
    showToast('Înregistrare salvată cu succes!', 'success');
    recordingTime = 0;
}

function deletePerson(name) {
    if (confirm(`Ești sigur că vrei să ștergi vocea pentru "${name}"?`)) {
        showToast(`Vocea pentru "${name}" a fost ștearsă`, 'info');
    }
}

// ============================================
// SETTINGS
// ============================================

function toggleDarkMode() {
    const toggle = document.getElementById('dark-mode-toggle');
    document.body.classList.toggle('dark-mode', toggle.checked);
    showToast(toggle.checked ? 'Dark mode activat' : 'Dark mode dezactivat', 'info');
}

// ============================================
// UTILITIES
// ============================================

function showToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#7BC8A4' : type === 'error' ? '#E74C3C' : '#6B9BD1'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideDown 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
    
    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        to {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
    }
`;
document.head.appendChild(style);

