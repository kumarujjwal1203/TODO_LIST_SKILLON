document.addEventListener("DOMContentLoaded", () => {
  const addTaskBtn = document.getElementById("addTaskBtn");
  const taskInput = document.getElementById("taskInput");
  const backlogTasks = document.getElementById("backlogTasks");
  const pendingTasks = document.getElementById("pendingTasks");
  const inProgressTasks = document.getElementById("inProgressTasks");
  const completedTasks = document.getElementById("completedTasks");

  async function loadTasks() {
    const response = await fetch("http://localhost:5000/tasks");
    const tasks = await response.json();
    displayTasks(tasks);
  }

  function displayTasks(tasks) {
    backlogTasks.innerHTML = "";
    pendingTasks.innerHTML = "";
    inProgressTasks.innerHTML = "";
    completedTasks.innerHTML = "";

    tasks.forEach((task) => {
      const taskElement = createTaskElement(task);
      if (task.status === "backlog") {
        backlogTasks.appendChild(taskElement);
      } else if (task.status === "pending") {
        pendingTasks.appendChild(taskElement);
      } else if (task.status === "in-progress") {
        inProgressTasks.appendChild(taskElement);
      } else {
        completedTasks.appendChild(taskElement);
      }
    });
  }

  function createTaskElement(task) {
    const taskItem = document.createElement("li");
    taskItem.classList.add("task-item");

    taskItem.innerHTML = `
            <span>${task.name}</span>
            <div>
                <button class="move-btn" onclick="moveTask(event, '${task._id}', 'pending')">Move to Pending</button>
                <button class="move-btn" onclick="moveTask(event, '${task._id}', 'in-progress')">Move to In Progress</button>
                <button class="move-btn" onclick="moveTask(event, '${task._id}', 'completed')">Move to Completed</button>
                <button onclick="removeTask(event, '${task._id}')">Remove</button>
            </div>
        `;
    return taskItem;
  }

  addTaskBtn.addEventListener("click", async () => {
    const taskContent = taskInput.value.trim();
    if (taskContent) {
      const response = await fetch("http://localhost:5000/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: taskContent }),
      });
      const newTask = await response.json();
      taskInput.value = "";
      loadTasks();
    }
  });

  window.removeTask = async function (event, taskId) {
    const response = await fetch(`http://localhost:5000/tasks/${taskId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      console.log("Task removed");
      loadTasks();
    } else {
      console.error("Failed to remove task");
    }
  };

  window.moveTask = async function (event, taskId, newStatus) {
    await fetch(`http://localhost:5000/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    loadTasks();
  };

  loadTasks();
});
