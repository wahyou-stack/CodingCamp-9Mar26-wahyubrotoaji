// Productivity Dashboard - Main Application

// Storage Manager Module
const StorageManager = (() => {
    let storageAvailable = true;

    // Check if localStorage is available
    const checkAvailability = () => {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    };

    storageAvailable = checkAvailability();

    return {
        isAvailable() {
            return storageAvailable;
        },

        get(key) {
            if (!storageAvailable) return null;
            
            try {
                const item = localStorage.getItem(key);
                if (item === null) return null;
                
                const parsed = JSON.parse(item);
                
                // Validate that the data is an array
                if (!Array.isArray(parsed)) {
                    console.warn(`Invalid data structure for key ${key}, clearing...`);
                    this.remove(key);
                    return [];
                }
                
                return parsed;
            } catch (e) {
                console.error(`Error reading from storage (${key}):`, e);
                // Clear corrupted data
                this.remove(key);
                return [];
            }
        },

        set(key, value) {
            if (!storageAvailable) return false;
            
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                if (e.name === 'QuotaExceededError') {
                    console.error('Storage quota exceeded');
                } else {
                    console.error(`Error writing to storage (${key}):`, e);
                }
                return false;
            }
        },

        remove(key) {
            if (!storageAvailable) return false;
            
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                console.error(`Error removing from storage (${key}):`, e);
                return false;
            }
        },

        clear() {
            if (!storageAvailable) return false;
            
            try {
                localStorage.clear();
                return true;
            } catch (e) {
                console.error('Error clearing storage:', e);
                return false;
            }
        }
    };
})();

// Greeting Module
const GreetingModule = (() => {
    let greetingEl, dateEl, timeEl;

    const getGreeting = (hour) => {
        if (hour >= 5 && hour <= 11) return "Sugeng Enjang";
        if (hour >= 12 && hour <= 16) return "Sugeng Siang";
        if (hour >= 17 && hour <= 20) return "Sugeng Sonten";
        return "Sugeng Dalu";

    };

    const formatDate = (date) => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { hour12: true });
    };

    const updateDateTime = () => {
        const now = new Date();
        const hour = now.getHours();
        
        greetingEl.textContent = getGreeting(hour);
        dateEl.textContent = formatDate(now);
        timeEl.textContent = formatTime(now);
    };

    return {
        init() {
            greetingEl = document.getElementById('greeting-text');
            dateEl = document.getElementById('current-date');
            timeEl = document.getElementById('current-time');

            if (!greetingEl || !dateEl || !timeEl) {
                console.error('Greeting component: Required DOM elements not found');
                return;
            }

            updateDateTime();
            setInterval(updateDateTime, 1000);
        }
    };
})();

// Timer Module
const TimerModule = (() => {
    const INITIAL_SECONDS = 1500; // 25 minutes
    let remainingSeconds = INITIAL_SECONDS;
    let isRunning = false;
    let intervalId = null;
    let displayEl, startBtn, stopBtn, resetBtn;

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const updateDisplay = () => {
        if (displayEl) {
            displayEl.textContent = formatTime(remainingSeconds);
        }
    };

    const tick = () => {
        if (remainingSeconds > 0) {
            remainingSeconds--;
            updateDisplay();
        }
        
        if (remainingSeconds === 0) {
            stop();
        }
    };

    const start = () => {
        if (!isRunning) {
            isRunning = true;
            intervalId = setInterval(tick, 1000);
        }
    };

    const stop = () => {
        if (isRunning) {
            isRunning = false;
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        }
    };

    const reset = () => {
        stop();
        remainingSeconds = INITIAL_SECONDS;
        updateDisplay();
    };

    return {
        init() {
            displayEl = document.getElementById('timer-display');
            startBtn = document.getElementById('timer-start');
            stopBtn = document.getElementById('timer-stop');
            resetBtn = document.getElementById('timer-reset');

            if (!displayEl || !startBtn || !stopBtn || !resetBtn) {
                console.error('Timer component: Required DOM elements not found');
                return;
            }

            startBtn.addEventListener('click', start);
            stopBtn.addEventListener('click', stop);
            resetBtn.addEventListener('click', reset);

            updateDisplay();
        }
    };
})();

// Todo Module
const TodoModule = (() => {
    const STORAGE_KEY = 'productivity-dashboard-todos';
    let todos = [];
    let inputEl, addBtn, listEl;

    const generateId = () => {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    };

    const loadTodos = () => {
        const stored = StorageManager.get(STORAGE_KEY);
        todos = stored || [];
    };

    const saveTodos = () => {
        StorageManager.set(STORAGE_KEY, todos);
    };

    const addTodo = (text) => {
        const trimmed = text.trim();
        if (trimmed.length === 0) return;

        const todo = {
            id: generateId(),
            text: trimmed,
            completed: false
        };

        todos.push(todo);
        saveTodos();
        render();
        
        if (inputEl) inputEl.value = '';
    };

    const editTodo = (id, newText) => {
        const trimmed = newText.trim();
        if (trimmed.length === 0) return;

        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.text = trimmed;
            saveTodos();
            render();
        }
    };

    const toggleTodo = (id) => {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            render();
        }
    };

    const deleteTodo = (id) => {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
    };

    const render = () => {
        if (!listEl) return;

        listEl.innerHTML = '';

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item${todo.completed ? ' completed' : ''}`;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = todo.completed;
            checkbox.addEventListener('change', () => toggleTodo(todo.id));

            const textSpan = document.createElement('span');
            textSpan.className = 'todo-text';
            textSpan.textContent = todo.text;

            const editBtn = document.createElement('button');
            editBtn.className = 'edit-btn';
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', () => {
                const newText = prompt('Edit task:', todo.text);
                if (newText !== null) {
                    editTodo(todo.id, newText);
                }
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

            li.appendChild(checkbox);
            li.appendChild(textSpan);
            li.appendChild(editBtn);
            li.appendChild(deleteBtn);

            listEl.appendChild(li);
        });
    };

    return {
        init() {
            inputEl = document.getElementById('todo-input');
            addBtn = document.getElementById('todo-add-btn');
            listEl = document.getElementById('todo-list');

            if (!inputEl || !addBtn || !listEl) {
                console.error('Todo component: Required DOM elements not found');
                return;
            }

            loadTodos();
            render();

            addBtn.addEventListener('click', () => {
                if (inputEl) addTodo(inputEl.value);
            });

            inputEl.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addTodo(inputEl.value);
                }
            });
        }
    };
})();

// Links Module
const LinksModule = (() => {
    const STORAGE_KEY = 'productivity-dashboard-links';
    let links = [];
    let nameInputEl, urlInputEl, addBtn, containerEl;

    const generateId = () => {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    };

    const normalizeUrl = (url) => {
        const trimmed = url.trim();
        if (trimmed.length === 0) return '';
        
        if (!/^https?:\/\//i.test(trimmed)) {
            return `https://${trimmed}`;
        }
        return trimmed;
    };

    const loadLinks = () => {
        const stored = StorageManager.get(STORAGE_KEY);
        links = stored || [];
    };

    const saveLinks = () => {
        StorageManager.set(STORAGE_KEY, links);
    };

    const addLink = (name, url) => {
        const trimmedName = name.trim();
        const normalizedUrl = normalizeUrl(url);
        
        if (trimmedName.length === 0 || normalizedUrl.length === 0) return;

        const link = {
            id: generateId(),
            name: trimmedName,
            url: normalizedUrl
        };

        links.push(link);
        saveLinks();
        render();
        
        if (nameInputEl) nameInputEl.value = '';
        if (urlInputEl) urlInputEl.value = '';
    };

    const deleteLink = (id) => {
        links = links.filter(l => l.id !== id);
        saveLinks();
        render();
    };

    const openLink = (url) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const render = () => {
        if (!containerEl) return;

        containerEl.innerHTML = '';

        links.forEach(link => {
            const linkWrapper = document.createElement('div');
            linkWrapper.style.display = 'inline-flex';
            linkWrapper.style.alignItems = 'center';
            linkWrapper.style.gap = '0.25rem';

            const linkBtn = document.createElement('button');
            linkBtn.className = 'link-button';
            linkBtn.textContent = link.name;
            linkBtn.addEventListener('click', () => openLink(link.url));

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            deleteBtn.style.padding = '0.5rem 0.75rem';
            deleteBtn.addEventListener('click', () => deleteLink(link.id));

            linkWrapper.appendChild(linkBtn);
            linkWrapper.appendChild(deleteBtn);
            containerEl.appendChild(linkWrapper);
        });
    };

    return {
        init() {
            nameInputEl = document.getElementById('link-name-input');
            urlInputEl = document.getElementById('link-url-input');
            addBtn = document.getElementById('link-add-btn');
            containerEl = document.getElementById('links-container');

            if (!nameInputEl || !urlInputEl || !addBtn || !containerEl) {
                console.error('Links component: Required DOM elements not found');
                return;
            }

            loadLinks();
            render();

            addBtn.addEventListener('click', () => {
                if (nameInputEl && urlInputEl) {
                    addLink(nameInputEl.value, urlInputEl.value);
                }
            });

            urlInputEl.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && nameInputEl && urlInputEl) {
                    addLink(nameInputEl.value, urlInputEl.value);
                }
            });
        }
    };
})();

// Initialize all modules when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check storage availability and display warning if unavailable
    if (!StorageManager.isAvailable()) {
        console.warn('Local Storage is unavailable - changes will not persist');
        
        // Display warning banner to user
        const warningBanner = document.createElement('div');
        warningBanner.style.cssText = 'background-color: #fff3cd; color: #856404; padding: 1rem; text-align: center; border-bottom: 1px solid #ffc107;';
        warningBanner.textContent = 'Storage disabled - changes won\'t persist across sessions';
        document.body.insertBefore(warningBanner, document.body.firstChild);
    }
    
    // Initialize all modules
    GreetingModule.init();
    TimerModule.init();
    TodoModule.init();
    LinksModule.init();
});
