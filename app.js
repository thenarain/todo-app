// GRAB DOM ELEMENTS
const form = document.getElementById("add-task-form");
const input = document.getElementById("task-input");
const inputCounter = document.getElementById('input-counter');
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const remainingCount = document.getElementById("remaining-count");
const btnClear = document.getElementById('btn-clear');
const filterBtns = document.querySelectorAll(".filter-btn");

// STATE
let tasks = [];
let currentFilter = "all";

// RENDER
function render() {
    const visibleTasks = tasks.filter((task) => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    taskList.innerHTML = visibleTasks
        .map(
            (task) => `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
    <input type="checkbox" class="task-checkbox" ${task.completed ? "checked" : ""}
    />
    <span class="task-text">${task.text}</span>
    <button class="btn-delete">x</button>
    </li>
    `
        )
        .join("");

    const remaining = tasks.filter((t) => !t.completed).length;
    taskCount.textContent = `${tasks.length} task${tasks.length !== 1 ? "s" : ""}`;
    remainingCount.textContent = `${remaining} remaining`;
}

// ADD TASK
form.addEventListener('submit', function (event) {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) return;
    if (text.length > 100) {
        inputCounter.classList.add('exceeding-counter');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
    };

    tasks.push(newTask);
    input.value = '';
    saveToStorage();
    render();
});

// INPUT COUNTER
input.addEventListener('input', function () {
    const count = this.value.length;
    inputCounter.textContent = `${count} / 100`;

    if (count > 80) {
        inputCounter.classList.add('exceeding-counter');
    }
    else {
        inputCounter.classList.remove('exceeding-counter');
    }
});

// TOGGLE AND DELETE
taskList.addEventListener('click', function (event) {
    const item = event.target.closest('.task-item');
    if (!item) return;

    const id = Number(item.dataset.id);

    if (event.target.classList.contains('task-checkbox')) {
        tasks = tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
    }

    if (event.target.classList.contains('btn-delete')) {
        tasks = tasks.filter(task => task.id !== id);
    }
    saveToStorage();
    render();
});

// FILTER BUTTONS
filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
        currentFilter = this.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        render();
    });
});

// CLEAR COMPLETED
btnClear.addEventListener('click', function () {
    tasks = tasks.filter(task => !task.completed);
    saveToStorage();
    render();
});

// STORAGE
function saveToStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadFromStorage() {
    const stored = localStorage.getItem('tasks');
    tasks = stored ? JSON.parse(stored) : [];
}

// INITIALIZE
loadFromStorage();
render();