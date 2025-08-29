let lists = JSON.parse(localStorage.getItem("lists")) || [];
let currentList = null;
let filter = "all";

function saveData() {
    localStorage.setItem("lists", JSON.stringify(lists));
}

function addList() {
    const name = document.getElementById("newListName").value.trim();
    if (!name) return alert("Enter a list name");
    const newList = { id: Date.now(), name, tasks: [] };
    lists.push(newList);
    document.getElementById("newListName").value = "";
    saveData();
    renderLists();
}

function selectList(id) {
    currentList = id;
    renderLists();
    renderTasks();
}

function addTask() {
    if (!currentList) return alert("Select a list first");
    const title = document.getElementById("taskTitle").value.trim();
    const due = document.getElementById("taskDue").value;
    const notes = document.getElementById("taskNotes").value;

    if (!title) return alert("Task title required");

    const task = {
        id: Date.now(),
        title,
        due,
        notes,
        completed: false
    };

    lists = lists.map(list =>
        list.id === currentList ? { ...list, tasks: [...list.tasks, task] } : list
    );

    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDue").value = "";
    document.getElementById("taskNotes").value = "";
    saveData();
    renderTasks();
}

function toggleTask(listId, taskId) {
    lists = lists.map(list => {
        if (list.id === listId) {
            list.tasks = list.tasks.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            );
        }
        return list;
    });
    saveData();
    renderTasks();
}

function deleteTask(listId, taskId) {
    lists = lists.map(list => {
        if (list.id === listId) {
            list.tasks = list.tasks.filter(task => task.id !== taskId);
        }
        return list;
    });
    saveData();
    renderTasks();
}

function editTask(listId, taskId) {
    const newTitle = prompt("Edit task:");
    if (!newTitle) return;
    lists = lists.map(list => {
        if (list.id === listId) {
            list.tasks = list.tasks.map(task =>
                task.id === taskId ? { ...task, title: newTitle } : task
            );
        }
        return list;
    });
    saveData();
    renderTasks();
}

function setFilter(f) {
    filter = f;
    renderTasks();
}

function renderLists() {
    const container = document.getElementById("lists");
    container.innerHTML = "";
    lists.forEach(list => {
        const div = document.createElement("div");
        div.className = "list-item" + (list.id === currentList ? " active" : "");
        div.onclick = () => selectList(list.id);

        const span = document.createElement("span");
        span.textContent = `${list.name} (${list.tasks.filter(t => !t.completed).length} pending)`;

        div.appendChild(span);
        container.appendChild(div);
    });
}

function renderTasks() {
    const container = document.getElementById("taskList");
    container.innerHTML = "";
    const title = document.getElementById("currentListTitle");

    const list = lists.find(l => l.id === currentList);
    if (!list) {
        title.textContent = "Select a List";
        return;
    }

    title.textContent = list.name;

    let tasks = list.tasks;
    if (filter === "active") tasks = tasks.filter(t => !t.completed);
    if (filter === "completed") tasks = tasks.filter(t => t.completed);

    tasks.forEach(task => {
        const div = document.createElement("div");
        div.className = "task" + (task.completed ? " completed" : "");

        const details = document.createElement("div");
        details.className = "task-details";
        details.innerHTML = `<div class="task-title">${task.title}</div>`;
        if (task.due) details.innerHTML += `<small>Due: ${new Date(task.due).toLocaleString()}</small>`;
        if (task.notes) details.innerHTML += `<small>Notes: ${task.notes}</small>`;

        const actions = document.createElement("div");
        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.className = "complete-btn";
        completeBtn.onclick = () => toggleTask(list.id, task.id);

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editTask(list.id, task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteTask(list.id, task.id);

        actions.append(completeBtn, editBtn, deleteBtn);

        div.append(details, actions);
        container.appendChild(div);
    });
}

renderLists();
renderTasks();