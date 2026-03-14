// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let userProfile = {
    name: '',
    goal: '',
    sleepHours: 8,
    favoriteCoffee: 'латте'
};

let tasks = [];
let completedTasksCount = 0;
let pomodoroStats = {
    today: 0,
    total: 0,
    lastDate: new Date().toDateString()
};

let achievements = {
    firstTask: false,
    fiveTasks: false,
    firstPomodoro: false,
    tenPomodoros: false,
    allTasksDone: false
};

// Блокировка для задач
let isTaskProcessing = false;

// ========== ЗАГРУЗКА И СОХРАНЕНИЕ ==========
function loadAllData() {
    try {
        const savedProfile = localStorage.getItem('coffee-profile');
        if (savedProfile) {
            userProfile = JSON.parse(savedProfile);
        }
        
        const savedTasks = localStorage.getItem('coffee-tasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        }
        
        const savedStats = localStorage.getItem('coffee-stats');
        if (savedStats) {
            const stats = JSON.parse(savedStats);
            completedTasksCount = stats.completedTasks || 0;
            pomodoroStats = stats.pomodoroStats || pomodoroStats;
        }
        
        const savedAchievements = localStorage.getItem('coffee-achievements');
        if (savedAchievements) {
            achievements = JSON.parse(savedAchievements);
        }
    } catch (e) {
        console.log('Ошибка загрузки данных');
    }
    
    updateProfileDisplay();
    renderTasks();
    updateAllStats();
    renderAchievements();
}

function saveAllData() {
    try {
        localStorage.setItem('coffee-profile', JSON.stringify(userProfile));
        localStorage.setItem('coffee-tasks', JSON.stringify(tasks));
        localStorage.setItem('coffee-stats', JSON.stringify({
            completedTasks: completedTasksCount,
            pomodoroStats: pomodoroStats
        }));
        localStorage.setItem('coffee-achievements', JSON.stringify(achievements));
    } catch (e) {
        console.log('Ошибка сохранения данных');
    }
}

// ========== ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ ==========
function switchPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.page === pageId) {
            btn.classList.add('active');
        }
    });
    
    if (pageId === 'home') {
        updateAllStats();
    }
}

// ========== ТЁМНАЯ ТЕМА ==========
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    
    const savedTheme = localStorage.getItem('coffee-theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeButton(savedTheme);
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('coffee-theme', newTheme);
        updateThemeButton(newTheme);
        renderAchievements();
    });
}

function updateThemeButton(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    
    const icon = btn.querySelector('i');
    const span = btn.querySelector('span');
    
    if (theme === 'light') {
        icon.className = 'fa-solid fa-moon';
        span.textContent = 'Темная тема';
    } else {
        icon.className = 'fa-solid fa-sun';
        span.textContent = 'Светлая тема';
    }
}

// ========== ПРОФИЛЬ ==========
function initProfile() {
    const saveBtn = document.getElementById('save-profile');
    if (!saveBtn) return;
    
    saveBtn.addEventListener('click', () => {
        const nameInput = document.getElementById('profile-name');
        const goalInput = document.getElementById('profile-goal');
        
        userProfile.name = nameInput ? nameInput.value : '';
        userProfile.goal = goalInput ? goalInput.value : '';
        
        saveAllData();
        updateProfileDisplay();
        showCelebration('☕ Профиль сохранён!');
    });
}

function updateProfileDisplay() {
    const nameDisplay = document.getElementById('username-display');
    const goalDisplay = document.getElementById('user-goal-display');
    const nameInput = document.getElementById('profile-name');
    const goalInput = document.getElementById('profile-goal');
    
    if (nameDisplay) {
        nameDisplay.textContent = userProfile.name || 'друг';
    }
    
    if (goalDisplay) {
        if (userProfile.goal) {
            goalDisplay.textContent = `🎯 ${userProfile.goal}`;
        } else {
            goalDisplay.textContent = 'Добавь цель на сегодня';
        }
    }
    
    if (nameInput) nameInput.value = userProfile.name || '';
    if (goalInput) goalInput.value = userProfile.goal || '';
}

// ========== ПЛАНИРОВЩИК ЗАДАЧ ==========
function renderTasks() {
    const tasksList = document.getElementById('tasks-list');
    if (!tasksList) return;
    
    if (tasks.length === 0) {
        tasksList.innerHTML = '<div class="empty-state">✨ Добавь свою первую задачу!</div>';
        return;
    }
    
    tasksList.innerHTML = '';
    
    tasks.forEach((task, index) => {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.innerHTML = `
            <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''} data-index="${index}">
            <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
            <button class="delete-task" data-index="${index}">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        tasksList.appendChild(taskElement);
    });
    
    updateTaskProgress();
    checkAchievements();
    saveAllData();
}

function updateTaskProgress() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const percentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    const progressBar = document.getElementById('task-progress');
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
}

// Обработчики задач
document.addEventListener('click', function(e) {
    // Добавление задачи
    if (e.target.id === 'add-task-btn' || e.target.closest('#add-task-btn')) {
        const input = document.getElementById('task-input');
        if (input && input.value.trim()) {
            tasks.push({
                text: input.value.trim(),
                completed: false
            });
            input.value = '';
            renderTasks();
            showCelebration('☕ Задача добавлена!');
        }
    }
    
    // Удаление задачи
    if (e.target.classList.contains('delete-task') || e.target.closest('.delete-task')) {
        const btn = e.target.closest('.delete-task');
        if (btn) {
            const index = btn.dataset.index;
            tasks.splice(index, 1);
            renderTasks();
        }
    }
    
    // Отметка выполнения
    if (e.target.classList.contains('task-check')) {
        if (isTaskProcessing) return;
        isTaskProcessing = true;
        
        const index = e.target.dataset.index;
        const wasCompleted = tasks[index].completed;
        
        tasks[index].completed = e.target.checked;
        
        if (e.target.checked && !wasCompleted) {
            completedTasksCount++;
            
            const praise = [
                '☕ Отлично!',
                '🌟 Так держать!',
                '⚡ Молодец!',
                '🎉 Ещё одно дело!'
            ];
            showCelebration(praise[Math.floor(Math.random() * praise.length)]);
        }
        
        renderTasks();
        updateAllStats();
        
        setTimeout(() => {
            isTaskProcessing = false;
        }, 300);
    }
});

// ========== КАЛЬКУЛЯТОР СНА ==========
function initSleepCalculator() {
    const calculateBtn = document.getElementById('calculate-sleep');
    if (!calculateBtn) return;
    
    calculateBtn.addEventListener('click', function() {
        const wakeupTime = document.getElementById('wakeup-time').value;
        
        if (!wakeupTime) {
            alert('Выбери время подъема!');
            return;
        }
        
        let [hours, minutes] = wakeupTime.split(':').map(Number);
        
        let wakeDate = new Date();
        wakeDate.setHours(hours, minutes, 0);
        
        let sleepDate = new Date(wakeDate.getTime() - (userProfile.sleepHours || 8) * 60 * 60 * 1000);
        
        let sleepHours = sleepDate.getHours().toString().padStart(2, '0');
        let sleepMinutes = sleepDate.getMinutes().toString().padStart(2, '0');
        
        const timeDisplay = document.getElementById('sleep-time-display');
        const hoursDisplay = document.getElementById('sleep-hours');
        const resultDiv = document.getElementById('sleep-result');
        
        if (timeDisplay) timeDisplay.textContent = `${sleepHours}:${sleepMinutes}`;
        if (hoursDisplay) hoursDisplay.textContent = userProfile.sleepHours || 8;
        if (resultDiv) resultDiv.style.display = 'block';
        
        showCelebration('😴 Хорошего сна!');
    });
}

// ========== СОВЕТЫ ==========
const tips = {
    sleep: [
        {
            title: 'Сколько нужно спать?',
            text: 'Подросткам 14-17 лет нужно спать 8-10 часов. Недосып снижает работоспособность на 30%!',
            source: 'Роспотребнадзор'
        },
        {
            title: 'Как быстро заснуть?',
            text: 'За час до сна отложи телефон, проветри комнату, сделай ритуал (душ, чтение).',
            source: 'СОКПБ'
        },
        {
            title: 'Кофеин и сон',
            text: 'Не пей кофе за 6 часов до сна — он мешает выработке мелатонина.',
            source: 'Научные исследования'
        }
    ],
    study: [
        {
            title: 'Метод Помодоро',
            text: '25 минут работы, 5 отдыха. После 4 циклов — длинный перерыв 15-30 мин.',
            source: 'Francesco Cirillo'
        },
        {
            title: 'Перерывы важны',
            text: 'Каждые 45 минут учебы делай 10-минутный перерыв — глаза и мозг скажут спасибо.',
            source: 'Роспотребнадзор'
        },
        {
            title: 'Домашние задания',
            text: 'Лучшее время для уроков — 15:00-18:00. Не сиди за уроками больше 2-3 часов подряд.',
            source: 'Роспотребнадзор'
        }
    ],
    health: [
        {
            title: 'Гимнастика для глаз',
            text: 'Каждые 20 минут за компьютером смотри 20 секунд вдаль на 20 футов (6 метров).',
            source: 'Правило 20-20-20'
        },
        {
            title: 'Физическая активность',
            text: 'Подростку нужно минимум 60 минут движения в день. Прогулка, спорт, даже танцы в комнате — считаются!',
            source: 'ВОЗ'
        },
        {
            title: 'Осанка за компьютером',
            text: 'Сиди так: экран на уровне глаз, спина прямая, ноги на полу, локти под 90°.',
            source: 'Эргономика'
        }
    ],
    coffee: [
        {
            title: 'Сколько кофе можно пить?',
            text: 'Подросткам не больше 100 мг кофеина в день (1-2 чашки). Передозировка = тревожность и бессонница.',
            source: 'American Academy of Pediatrics'
        },
        {
            title: 'Кофе и вода',
            text: 'Кофе обезвоживает. На каждую чашку кофе выпивай стакан воды.',
            source: 'Нутрициологи'
        },
        {
            title: 'Лучшее время для кофе',
            text: 'Не пей кофе сразу после пробуждения. Подожди 1-2 часа, пока снизится кортизол.',
            source: 'Циркадная биология'
        }
    ]
};

function initTips() {
    const categoryBtns = document.querySelectorAll('.tip-category');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.dataset.category;
            renderTips(category);
        });
    });
    
    renderTips('sleep');
}

function renderTips(category) {
    const tipsList = document.getElementById('tips-list');
    if (!tipsList) return;
    
    const categoryTips = tips[category] || [];
    
    tipsList.innerHTML = categoryTips.map(tip => `
        <div class="tip-item">
            <h3>${tip.title}</h3>
            <p>${tip.text}</p>
            <div class="tip-source">
                <i class="fa-solid fa-book-open"></i> ${tip.source}
            </div>
        </div>
    `).join('');
}

// ========== ДОСТИЖЕНИЯ ==========
function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;
    
    const achievementsList = [
        { icon: '☕', name: 'Первая чашка', desc: 'Выполни первое дело', done: completedTasksCount >= 1 },
        { icon: '☕☕', name: 'Кофеман', desc: '5 выполненных дел', done: completedTasksCount >= 5 },
        { icon: '🍅', name: 'Первый помидор', desc: 'Заверши первый помодоро', done: pomodoroStats.total >= 1 },
        { icon: '🍅🍅', name: 'Фермер', desc: '10 помодоро', done: pomodoroStats.total >= 10 },
        { icon: '🏆', name: 'Идеальный день', desc: 'Все дела сделаны', done: tasks.length > 0 && tasks.every(t => t.completed) }
    ];
    
    grid.innerHTML = achievementsList.map(ach => `
        <div class="achievement-card ${ach.done ? 'unlocked' : ''}">
            <div class="achievement-icon">${ach.icon}</div>
            <h4>${ach.name}</h4>
            <p>${ach.desc}</p>
        </div>
    `).join('');
}

function checkAchievements() {
    let updated = false;
    
    if (completedTasksCount >= 1 && !achievements.firstTask) {
        achievements.firstTask = true;
        updated = true;
    }
    
    if (completedTasksCount >= 5 && !achievements.fiveTasks) {
        achievements.fiveTasks = true;
        updated = true;
    }
    
    if (tasks.length > 0 && tasks.every(t => t.completed) && !achievements.allTasksDone) {
        achievements.allTasksDone = true;
        updated = true;
    }
    
    if (pomodoroStats.total >= 1 && !achievements.firstPomodoro) {
        achievements.firstPomodoro = true;
        updated = true;
    }
    
    if (pomodoroStats.total >= 10 && !achievements.tenPomodoros) {
        achievements.tenPomodoros = true;
        updated = true;
    }
    
    if (updated) {
        saveAllData();
        renderAchievements();
        showCelebration('🏆 Новое достижение!');
    }
}

// ========== ПОМОДОРО ТАЙМЕР ==========
let timerInterval = null;
let timerRunning = false;
let timerPaused = false;
let timerSeconds = 25 * 60;
let currentPhase = 'work';
let currentCycle = 1;
let totalCycles = 4;
let workTime = 25;
let breakTime = 5;
let longBreakTime = 15;

function initPomodoro() {
    const startBtn = document.getElementById('timer-start');
    const pauseBtn = document.getElementById('timer-pause');
    const resetBtn = document.getElementById('timer-reset');
    const applyBtn = document.getElementById('apply-pomodoro-settings');
    
    if (startBtn) startBtn.addEventListener('click', startTimer);
    if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
    if (resetBtn) resetBtn.addEventListener('click', resetTimer);
    if (applyBtn) applyBtn.addEventListener('click', applySettings);
    
    loadPomodoroSettings();
}

function loadPomodoroSettings() {
    const saved = localStorage.getItem('pomodoro-settings');
    if (saved) {
        const settings = JSON.parse(saved);
        workTime = settings.work || 25;
        breakTime = settings.break || 5;
        longBreakTime = settings.long || 15;
        totalCycles = settings.cycles || 4;
        
        const workInput = document.getElementById('pomodoro-work');
        const breakInput = document.getElementById('pomodoro-break');
        const longInput = document.getElementById('pomodoro-long');
        const cyclesInput = document.getElementById('pomodoro-cycles');
        
        if (workInput) workInput.value = workTime;
        if (breakInput) breakInput.value = breakTime;
        if (longInput) longInput.value = longBreakTime;
        if (cyclesInput) cyclesInput.value = totalCycles;
    }
    
    resetTimer();
}

function applySettings() {
    const workInput = document.getElementById('pomodoro-work');
    const breakInput = document.getElementById('pomodoro-break');
    const longInput = document.getElementById('pomodoro-long');
    const cyclesInput = document.getElementById('pomodoro-cycles');
    
    workTime = parseInt(workInput ? workInput.value : 25) || 25;
    breakTime = parseInt(breakInput ? breakInput.value : 5) || 5;
    longBreakTime = parseInt(longInput ? longInput.value : 15) || 15;
    totalCycles = parseInt(cyclesInput ? cyclesInput.value : 4) || 4;
    
    localStorage.setItem('pomodoro-settings', JSON.stringify({
        work: workTime,
        break: breakTime,
        long: longBreakTime,
        cycles: totalCycles
    }));
    
    resetTimer();
    showCelebration('⚙️ Настройки сохранены!');
}

function startTimer() {
    if (timerRunning) return;
    
    timerRunning = true;
    timerPaused = false;
    
    timerInterval = setInterval(() => {
        if (!timerPaused) {
            timerSeconds--;
            updateTimerDisplay();
            
            if (timerSeconds <= 0) {
                nextPhase();
            }
        }
    }, 1000);
}

function pauseTimer() {
    timerPaused = !timerPaused;
}

function resetTimer() {
    stopTimer();
    
    currentPhase = 'work';
    currentCycle = 1;
    timerSeconds = workTime * 60;
    
    updateTimerDisplay();
    updatePhaseDisplay();
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    timerRunning = false;
    timerPaused = false;
}

function nextPhase() {
    if (currentPhase === 'work') {
        pomodoroStats.today++;
        pomodoroStats.total++;
        
        if (currentCycle >= totalCycles) {
            currentPhase = 'longBreak';
            timerSeconds = longBreakTime * 60;
            currentCycle = 1;
        } else {
            currentPhase = 'break';
            timerSeconds = breakTime * 60;
            currentCycle++;
        }
    } else {
        currentPhase = 'work';
        timerSeconds = workTime * 60;
    }
    
    updatePhaseDisplay();
    updateAllStats();
    checkAchievements();
    saveAllData();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    const display = document.getElementById('timer-display');
    if (display) {
        display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function updatePhaseDisplay() {
    const phaseMap = {
        'work': 'Работа',
        'break': 'Перерыв',
        'longBreak': 'Длинный перерыв'
    };
    
    const phaseEl = document.getElementById('timer-phase');
    const cycleEl = document.getElementById('timer-cycle');
    
    if (phaseEl) {
        phaseEl.innerHTML = `<i class="fa-solid fa-mug-hot"></i> ${phaseMap[currentPhase]}`;
    }
    if (cycleEl) {
        cycleEl.textContent = `Цикл ${currentCycle}/${totalCycles}`;
    }
}

// ========== БУДИЛЬНИК ==========
function initAlarm() {
    const alarmBtn = document.getElementById('open-alarm');
    if (!alarmBtn) return;
    
    alarmBtn.addEventListener('click', () => {
        alert('⏰ Открой приложение "Часы" на телефоне, чтобы поставить будильник!');
    });
}

// ========== СТАТИСТИКА ==========
function updateAllStats() {
    const tasksStats = document.getElementById('stats-tasks');
    const pomodoroStatsEl = document.getElementById('stats-pomodoros');
    const daysStats = document.getElementById('stats-days');
    
    if (tasksStats) tasksStats.textContent = completedTasksCount;
    if (pomodoroStatsEl) pomodoroStatsEl.textContent = pomodoroStats.total;
    
    const firstVisit = localStorage.getItem('first-visit');
    if (!firstVisit) {
        localStorage.setItem('first-visit', new Date().toDateString());
        if (daysStats) daysStats.textContent = 1;
    } else {
        const days = Math.floor((new Date() - new Date(firstVisit)) / (1000 * 60 * 60 * 24)) + 1;
        if (daysStats) daysStats.textContent = days;
    }
    
    updateCoffeeMood();
}

function updateCoffeeMood() {
    const energyLevel = document.getElementById('energy-level');
    const moodText = document.getElementById('mood-text');
    const quoteElement = document.getElementById('coffee-quote');
    
    if (!energyLevel || !moodText) return;
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const percentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    energyLevel.style.width = percentage + '%';
    
    if (percentage === 0) {
        moodText.textContent = '☕ Добавь дела в планер';
    } else if (percentage < 30) {
        moodText.textContent = '☕ Первый глоточек';
    } else if (percentage < 60) {
        moodText.textContent = '☕☕ На полпути';
    } else if (percentage < 100) {
        moodText.textContent = '☕☕☕ Почти готово';
    } else {
        moodText.textContent = '🎉 ИДЕАЛЬНЫЙ КОФЕ!';
    }
    
    const quotes = [
        '"Утро без плана — как кофе без кофеина"',
        '"Ты — бариста своей жизни!"',
        '"Каждое дело — глоток бодрости"',
        '"Сделал дело — выпей кофе смело"'
    ];
    
    if (quoteElement) {
        quoteElement.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    }
    
    updateCoffeeCups();
}

function updateCoffeeCups() {
    const cups = document.querySelectorAll('.cup');
    const completedTasks = tasks.filter(t => t.completed).length;
    
    cups.forEach((cup, index) => {
        if (index < completedTasks) {
            cup.classList.add('filled');
        } else {
            cup.classList.remove('filled');
        }
    });
}

// ========== УВЕДОМЛЕНИЯ ==========
function showCelebration(text) {
    const celebration = document.getElementById('coffee-celebration');
    const textElement = document.getElementById('celebration-text');
    
    if (!celebration || !textElement) return;
    
    textElement.textContent = text;
    celebration.style.display = 'block';
    
    setTimeout(() => {
        celebration.style.display = 'none';
    }, 2000);
}

// ========== ЗАПУСК ==========
document.addEventListener('DOMContentLoaded', function() {
    loadAllData();
    initTheme();
    initProfile();
    initSleepCalculator();
    initTips();
    initPomodoro();
    initAlarm();
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchPage(this.dataset.page);
        });
    });
    
    setTimeout(() => {
        if (userProfile.name) {
            showCelebration(`☕ С возвращением, ${userProfile.name}!`);
        }
    }, 500);
});