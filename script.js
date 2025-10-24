// Simple To-Do List - Vanilla JS, localStorage persistence, filtering
const STORAGE_KEY = 'todo_tasks_v1';
let tasks = [];
let currentFilter = 'all';

// Elements
const input = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const filters = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('task-count');

// Load and initialize
init();

function init(){
  loadTasks();
  bindEvents();
  render();
}

function bindEvents(){
  addBtn.addEventListener('click', () => handleAdd());
  input.addEventListener('keydown', (e) => { if(e.key === 'Enter') handleAdd(); });

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    })
  })
}

function handleAdd(){
  const text = input.value.trim();
  if(!text) return; // ignore empty
  const task = {
    id: Date.now().toString(),
    text,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(task); // newest first
  saveTasks();
  input.value = '';
  render();
  input.focus();
}

function createTaskNode(task){
  const li = document.createElement('li');
  li.className = 'task-item';
  if(task.completed) li.classList.add('completed');
  li.dataset.id = task.id;

  const left = document.createElement('div');
  left.className = 'task-left';

  const text = document.createElement('div');
  text.className = 'task-text';
  text.textContent = task.text;
  text.title = task.text;

  const status = document.createElement('div');
  status.className = 'status';
  status.textContent = task.completed ? 'Completed' : 'In Progress';

  left.appendChild(text);
  left.appendChild(status);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const doneBtn = document.createElement('button');
  doneBtn.className = 'action-btn done';
  doneBtn.textContent = task.completed ? 'Undo' : 'Done';
  doneBtn.addEventListener('click', () => toggleComplete(task.id));

  const delBtn = document.createElement('button');
  delBtn.className = 'action-btn delete';
  delBtn.textContent = 'Delete';
  delBtn.addEventListener('click', () => deleteTask(task.id));

  actions.appendChild(doneBtn);
  actions.appendChild(delBtn);

  li.appendChild(left);
  li.appendChild(actions);
  return li;
}

function render(){
  // Clear
  taskList.innerHTML = '';
  // Filter tasks
  const filtered = tasks.filter(t => {
    if(currentFilter === 'all') return true;
    if(currentFilter === 'completed') return t.completed;
    if(currentFilter === 'active') return !t.completed;
    return true;
  });

  if(filtered.length === 0){
    const empty = document.createElement('li');
    empty.className = 'task-item';
    empty.style.justifyContent = 'center';
    empty.textContent = 'No tasks to show.';
    taskList.appendChild(empty);
  } else {
    filtered.forEach(t => taskList.appendChild(createTaskNode(t)));
  }

  updateCounts();
}

function updateCounts(){
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active = total - completed;
  taskCount.textContent = `${total} ${total === 1 ? 'task' : 'tasks'} • ${active} in progress • ${completed} completed`;
}

function toggleComplete(id){
  const idx = tasks.findIndex(t => t.id === id);
  if(idx === -1) return;
  tasks[idx].completed = !tasks[idx].completed;
  saveTasks();
  render();
}

function deleteTask(id){
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function saveTasks(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }catch(e){ console.warn('Could not save tasks', e) }
}

function loadTasks(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  }catch(e){ tasks = []; console.warn('Could not load tasks', e) }
}
