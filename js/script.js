let pomodoroInterval;
let timerRunning = false;
let timeLeft = 25 * 60;

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [
    { name: 'github', url: 'https://github.com' },
    { name: 'google', url: 'https://google.com' }
];
let userName = localStorage.getItem('userName') || 'user';

const timeDisplay = document.getElementById('time-display');
const dateDisplay = document.getElementById('date-display');
const greetingText = document.getElementById('greeting-text');

const timerDisplayEl = document.getElementById('timer-display');
const customMinutesInput = document.getElementById('custom-minutes');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const resetBtn = document.getElementById('reset-btn');

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoError = document.getElementById('todo-error');

const linkForm = document.getElementById('link-form');
const linkNameInput = document.getElementById('link-name');
const linkUrlInput = document.getElementById('link-url');
const linksContainer = document.getElementById('links-container');

function updateClock() {
    const now = new Date();
    timeDisplay.textContent = now.toLocaleTimeString('en-us', { hour12: false });
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = now.toLocaleDateString('en-us', options);

    const hours = now.getHours();
    let greeting = 'good night';
    if (hours >= 5 && hours < 12) greeting = 'good morning';
    else if (hours >= 12 && hours < 17) greeting = 'good afternoon';
    else if (hours >= 17 && hours < 21) greeting = 'good evening';

    greetingText.innerHTML = `${greeting}, <span id="user-name" contenteditable="true">${userName}</span>!`;
    setupNameChange();
}

function setupNameChange() {
    const nameEl = document.getElementById('user-name');
    if (nameEl) {
        nameEl.addEventListener('blur', (e) => {
            userName = e.target.textContent.trim() || 'user';
            localStorage.setItem('userName', userName);
        });
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplayEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    pomodoroInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(pomodoroInterval);
            timerRunning = false;
            alert('time is up!');
            resetTimer();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(pomodoroInterval);
    timerRunning = false;
}

function resetTimer() {
    stopTimer();
    const customMinutes = parseInt(customMinutesInput.value) || 25;
    timeLeft = customMinutes * 60;
    updateTimerDisplay();
}

customMinutesInput.addEventListener('change', resetTimer);
startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);

function renderTasks() {
    todoList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${task.done ? 'done' : ''}`;
        li.innerHTML = `
            <span class="todo-item-text">${task.text}</span>
            <div class="todo-actions">
                <button class="btn btn-secondary" onclick="editTask(${index})">edit</button>
                <button class="btn btn-danger" onclick="deleteTask(${index})">x</button>
            </div>
        `;
        li.querySelector('.todo-item-text').addEventListener('click', () => toggleTask(index));
        todoList.appendChild(li);
    });
}

todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskText = todoInput.value.trim();
    if (tasks.some(t => t.text.toLowerCase() === taskText.toLowerCase())) {
        todoError.style.display = 'block';
        return;
    }
    todoError.style.display = 'none';
    tasks.push({ text: taskText, done: false });
    localStorage.setItem('tasks', JSON.stringify(tasks));
    todoInput.value = '';
    renderTasks();
});

function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

function editTask(index) {
    const newText = prompt('edit task:', tasks[index].text);
    if (newText) {
        tasks[index].text = newText;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }
}

function deleteTask(index) {
    tasks.splice(index, 1);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

function renderLinks() {
    linksContainer.innerHTML = '';
    quickLinks.forEach((link, index) => {
        const div = document.createElement('div');
        div.className = 'link-btn-group';
        div.innerHTML = `<a href="${link.url}" target="_blank">${link.name}</a><button class="delete-link-btn" onclick="deleteLink(${index})">×</button>`;
        linksContainer.appendChild(div);
    });
}

linkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    quickLinks.push({ name: linkNameInput.value, url: linkUrlInput.value });
    localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
    linkNameInput.value = '';
    linkUrlInput.value = '';
    renderLinks();
});

function deleteLink(index) {
    quickLinks.splice(index, 1);
    localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
    renderLinks();
}

setInterval(updateClock, 1000);
updateClock();
resetTimer();
renderTasks();
renderLinks();
// --- 5. extra features (dark mode & sort) ---

// dark mode
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
});

// load dark mode
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// sort tasks
const sortBtn = document.getElementById('sort-btn');
sortBtn.addEventListener('click', () => {
    tasks.sort((a, b) => a.text.localeCompare(b.text));
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
});