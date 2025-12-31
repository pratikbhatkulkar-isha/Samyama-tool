// Create alarm ON INSTALL (very important)
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("timerChecker", {
    periodInMinutes: 1 / 60 // every second
  });
});

// Alarm listener
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== "timerChecker") return;

  chrome.storage.local.get({ timers: [] }, (res) => {
    const now = Date.now();
    let updated = false;

    res.timers.forEach((t) => {
      if (t.active && now >= t.next) {

        // 🔔 SHOW TOAST
        chrome.notifications.create({
          type: "basic",
          iconUrl: chrome.runtime.getURL("icon.png"),
          title: "⏰ Reminder",
          message: t.message || "Time is over!",
          priority: 2
        });

        // 🔁 repeat
        t.next = now + t.minutes * 60000;
        updated = true;
      }
    });

    if (updated) {
      chrome.storage.local.set({ timers: res.timers });
    }
  });
});
