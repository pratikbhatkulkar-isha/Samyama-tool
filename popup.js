const minutesInput = document.getElementById("minutes");
const messageInput = document.getElementById("message");
const list = document.getElementById("timerList");

document.getElementById("add").addEventListener("click", () => {
  const minutes = Number(minutesInput.value);
  const message = messageInput.value || "Reminder!";

  if (!minutes || minutes <= 0) return;

  const timer = {
    id: Date.now(),
    minutes,
    message,
    next: Date.now() + minutes * 60000,
    active: true
  };

  chrome.storage.local.get({ timers: [] }, res => {
    res.timers.push(timer);
    chrome.storage.local.set({ timers: res.timers });
  });

  chrome.runtime.sendMessage({ action: "start" });

  minutesInput.value = "";
  messageInput.value = "";
});

function render() {
  chrome.storage.local.get({ timers: [] }, res => {
    list.innerHTML = "";

    res.timers.forEach(t => {
      if (!t.active) return;

      const remain = Math.max(0, Math.floor((t.next - Date.now()) / 1000));
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${Math.floor(remain / 60)}m ${remain % 60}s</td>
        <td>${t.message}</td>
        <td class="action">
          <button class="edit" data-id="${t.id}">Edit</button>
          <button class="stop" data-id="${t.id}">Stop</button>
          <button class="delete" data-id="${t.id}">Delete</button>
        </td>
      `;
      list.appendChild(tr);
    });
  });
}

/* EVENT DELEGATION */
list.addEventListener("click", e => {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  chrome.storage.local.get({ timers: [] }, res => {
    let timers = res.timers;

    // ✏️ EDIT
    if (e.target.classList.contains("edit")) {
      const newMin = prompt("Enter new minutes:");
      if (!newMin) return;

      timers.forEach(t => {
        if (t.id === id) {
          t.minutes = Number(newMin);
          t.next = Date.now() + t.minutes * 60000;
        }
      });
    }

    // ⏹ STOP
    if (e.target.classList.contains("stop")) {
      timers.forEach(t => {
        if (t.id === id) t.active = false;
      });
    }

    // 🗑️ DELETE
    if (e.target.classList.contains("delete")) {
      timers = timers.filter(t => t.id !== id);
    }

    chrome.storage.local.set({ timers });
  });
});

setInterval(render, 1000);
