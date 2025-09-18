// Global variables
let currentUser = null;
let userData = {
    name: '',
    email: '',
    level: 1,
    points: 0,
    storyProgress: {
        chapter1: 0,
        chapter2: 0,
        chapter3: 0
    },
    adventureProgress: {
        scenario1: 0,
        scenario2: 0,
        scenario3: 0
    },
    achievements: [],
    settings: {
        language: 'english',
        soundEffects: true,
        backgroundMusic: true
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    setupEventListeners();
    
    // Check if user is already logged in
    if (currentUser) {
        showDashboard();
    } else {
        showAuth();
        maybeShowDeviceChoice();
    }
});

// Navigation to Scene 1 (Story Intro)
function goToScene1() {
    window.location.href = 'scene1.html';
}

// Setup event listeners
function setupEventListeners() {
    // Auth form submissions
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
    
    // Settings form changes
    document.querySelectorAll('input[name="language"]').forEach(radio => {
        radio.addEventListener('change', updateLanguage);
    });
    
    document.getElementById('sound-effects').addEventListener('change', updateAudioSettings);
    document.getElementById('background-music').addEventListener('change', updateAudioSettings);
}

// Auth Functions
function switchTab(tab) {
    // Remove active class from all tabs and forms
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    // Add active class to selected tab and form
    event.target.classList.add('active');
    document.getElementById(tab + '-form').classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Simple validation
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('preventixUsers') || '{}');
    if (users[email] && users[email].password === password) {
        currentUser = email;
        userData = { ...userData, ...users[email] };
        saveUserData();
        showDashboard();
    } else {
        alert('Invalid email or password');
    }
}

function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    // Simple validation
    if (!name || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('preventixUsers') || '{}');
    if (users[email]) {
        alert('User already exists with this email');
        return;
    }
    
    // Create new user
    users[email] = {
        name: name,
        email: email,
        password: password,
        level: 1,
        points: 0,
        storyProgress: {
            chapter1: 0,
            chapter2: 0,
            chapter3: 0
        },
        adventureProgress: {
            scenario1: 0,
            scenario2: 0,
            scenario3: 0
        },
        achievements: [],
        settings: {
            language: 'english',
            soundEffects: true,
            backgroundMusic: true
        }
    };
    
    localStorage.setItem('preventixUsers', JSON.stringify(users));
    currentUser = email;
    userData = users[email];
    saveUserData();
    showDashboard();
}

// UI Functions
function showAuth() {
    document.getElementById('auth-container').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    updateDashboard();
}

// Device choice overlay
function maybeShowDeviceChoice() {
    const chosen = localStorage.getItem('preventixDevicePref');
    if (!chosen) {
        const overlay = document.getElementById('device-choice-overlay');
        if (overlay) overlay.classList.remove('hidden');
    }
}

function hideDeviceChoice() {
    const overlay = document.getElementById('device-choice-overlay');
    if (overlay) overlay.classList.add('hidden');
}

function selectDevice(mode) {
    localStorage.setItem('preventixDevicePref', mode);
    // Optional: apply CSS class for mobile specific tweaks
    if (mode === 'mobile') {
        document.documentElement.classList.add('is-mobile-choice');
    } else {
        document.documentElement.classList.remove('is-mobile-choice');
    }
    hideDeviceChoice();
}

// Auth intro acknowledgment gate
function acknowledgeAuthIntro() {
    const intro = document.getElementById('auth-intro');
    const tabs = document.getElementById('auth-tabs');
    intro.classList.add('hidden');
    tabs.classList.remove('hidden');
    // default to show login form
    document.getElementById('login-form').classList.add('active');
}

function updateDashboard() {
    if (!currentUser) return;
    
    // Update user info
    document.getElementById('user-name').textContent = userData.name;
    document.getElementById('user-level').textContent = `Level ${userData.level}`;
    
    // Update progress bars
    const storyProgress = calculateStoryProgress();
    const adventureProgress = calculateAdventureProgress();
    
    document.getElementById('story-progress').style.width = storyProgress + '%';
    document.getElementById('story-progress-text').textContent = storyProgress + '% Complete';
    
    document.getElementById('adventure-progress').style.width = adventureProgress + '%';
    document.getElementById('adventure-progress-text').textContent = adventureProgress + '% Complete';
    
    // Update stats
    document.getElementById('total-points').textContent = userData.points;
    document.getElementById('current-level').textContent = userData.level;
}

function calculateStoryProgress() {
    const chapters = Object.values(userData.storyProgress);
    const totalProgress = chapters.reduce((sum, progress) => sum + progress, 0);
    return Math.round(totalProgress / chapters.length);
}

function calculateAdventureProgress() {
    const scenarios = Object.values(userData.adventureProgress);
    const totalProgress = scenarios.reduce((sum, progress) => sum + progress, 0);
    return Math.round(totalProgress / scenarios.length);
}

// Modal Functions
function openStoryMode() {
    document.getElementById('story-modal').classList.remove('hidden');
    updateStoryModal();
}

function openAdventureMode() {
    document.getElementById('adventure-modal').classList.remove('hidden');
    updateAdventureModal();
}

function openRank() {
    document.getElementById('rank-modal').classList.remove('hidden');
    updateRankModal();
}

function openSettings() {
    document.getElementById('settings-modal').classList.remove('hidden');
    updateSettingsModal();
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function updateStoryModal() {
    // Update chapter progress
    Object.keys(userData.storyProgress).forEach((chapter, index) => {
        const progress = userData.storyProgress[chapter];
        const progressBar = document.getElementById(`chapter${index + 1}-progress`);
        const progressText = document.getElementById(`chapter${index + 1}-text`);
        
        if (progressBar && progressText) {
            progressBar.style.width = progress + '%';
            progressText.textContent = progress + '% Complete';
        }
    });
}

function updateAdventureModal() {
    // Adventure modal doesn't need specific updates for now
}

function updateRankModal() {
    // Update stats in rank modal
    document.getElementById('modal-total-points').textContent = userData.points;
    document.getElementById('modal-current-level').textContent = userData.level;
    
    // Calculate completed stories and adventures
    const storiesCompleted = Object.values(userData.storyProgress).filter(p => p === 100).length;
    const adventuresCompleted = Object.values(userData.adventureProgress).filter(p => p === 100).length;
    
    document.getElementById('stories-completed').textContent = storiesCompleted;
    document.getElementById('adventures-completed').textContent = adventuresCompleted;
    
    // Update achievements
    updateAchievements();
}

function updateSettingsModal() {
    // Update profile info
    document.getElementById('profile-name').textContent = userData.name;
    document.getElementById('profile-email').textContent = userData.email;
    document.getElementById('profile-level').textContent = userData.level;
    
    // Update settings
    document.querySelector(`input[name="language"][value="${userData.settings.language}"]`).checked = true;
    document.getElementById('sound-effects').checked = userData.settings.soundEffects;
    document.getElementById('background-music').checked = userData.settings.backgroundMusic;
}

function updateAchievements() {
    const achievements = document.querySelectorAll('.achievement');
    
    // Check for achievements
    if (userData.storyProgress.chapter1 > 0 && !userData.achievements.includes('first-steps')) {
        userData.achievements.push('first-steps');
        achievements[0].classList.remove('locked');
        achievements[0].classList.add('unlocked');
    }
    
    if (userData.adventureProgress.scenario1 > 0 && !userData.achievements.includes('adventure-seeker')) {
        userData.achievements.push('adventure-seeker');
        achievements[1].classList.remove('locked');
        achievements[1].classList.add('unlocked');
    }
    
    if (userData.level >= 10 && !userData.achievements.includes('master')) {
        userData.achievements.push('master');
        achievements[2].classList.remove('locked');
        achievements[2].classList.add('unlocked');
    }
    
    saveUserData();
}

// Chapter and Scenario Functions
function startChapter(chapterNumber) {
    const chapterKey = `chapter${chapterNumber}`;
    const currentProgress = userData.storyProgress[chapterKey];
    
    if (currentProgress < 100) {
        // Simulate chapter completion
        userData.storyProgress[chapterKey] = 100;
        userData.points += 50;
        
        // Check for level up
        checkLevelUp();
        
        saveUserData();
        updateDashboard();
        updateStoryModal();
        updateRankModal();
        
        alert(`Chapter ${chapterNumber} completed! You earned 50 points.`);
    } else {
        alert('This chapter is already completed!');
    }
}

function startScenario(scenarioNumber) {
    const scenarioKey = `scenario${scenarioNumber}`;
    const currentProgress = userData.adventureProgress[scenarioKey];
    
    if (currentProgress < 100) {
        // Simulate scenario completion
        userData.adventureProgress[scenarioKey] = 100;
        userData.points += 75;
        
        // Check for level up
        checkLevelUp();
        
        saveUserData();
        updateDashboard();
        updateAdventureModal();
        updateRankModal();
        
        alert(`Scenario ${scenarioNumber} completed! You earned 75 points.`);
    } else {
        alert('This scenario is already completed!');
    }
}

function checkLevelUp() {
    const newLevel = Math.floor(userData.points / 200) + 1;
    if (newLevel > userData.level) {
        userData.level = newLevel;
        alert(`Level Up! You are now level ${userData.level}!`);
    }
}

// Settings Functions
function updateLanguage() {
    userData.settings.language = event.target.value;
    saveUserData();
    
    // Apply language changes (simplified)
    if (userData.settings.language === 'tagalog') {
        // In a real app, you would load Tagalog translations
        console.log('Language changed to Tagalog');
    } else {
        console.log('Language changed to English');
    }
}

function updateAudioSettings() {
    userData.settings.soundEffects = document.getElementById('sound-effects').checked;
    userData.settings.backgroundMusic = document.getElementById('background-music').checked;
    saveUserData();
}

// Data Persistence Functions
function saveUserData() {
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('preventixUsers') || '{}');
    users[currentUser] = userData;
    localStorage.setItem('preventixUsers', JSON.stringify(users));
}

function loadUserData() {
    const users = JSON.parse(localStorage.getItem('preventixUsers') || '{}');
    const lastUser = localStorage.getItem('preventixLastUser');
    
    if (lastUser && users[lastUser]) {
        currentUser = lastUser;
        userData = users[lastUser];
    }
}

function logout() {
    currentUser = null;
    userData = {
        name: '',
        email: '',
        level: 1,
        points: 0,
        storyProgress: {
            chapter1: 0,
            chapter2: 0,
            chapter3: 0
        },
        adventureProgress: {
            scenario1: 0,
            scenario2: 0,
            scenario3: 0
        },
        achievements: [],
        settings: {
            language: 'english',
            soundEffects: true,
            backgroundMusic: true
        }
    };
    
    localStorage.removeItem('preventixLastUser');
    showAuth();
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.add('hidden');
    }
});

// Prevent modal content clicks from closing modal
document.querySelectorAll('.modal-content').forEach(content => {
    content.addEventListener('click', function(e) {
        e.stopPropagation();
    });
});
