const C = globalThis.SS_CONFIG;
const M = globalThis.SSMatcher;
const $ = (id) => document.getElementById(id);
const PHRASE = "i accept spoilers";

const splitList = (s) =>
  s.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);

function render() {
  chrome.storage.sync.get(["extraKeywords", "allowHosts"], (sync) => {
    chrome.storage.local.get(["pausedUntil", "stats", "debugNow"], (local) => {
      const now = local.debugNow || Date.now();
      const expiry = M.expiryDate(C).getTime();
      const paused = local.pausedUntil && local.pausedUntil > now;
      const status = $("status");
      if (now >= expiry) {
        status.textContent = "Off: the movie's out, enjoy!";
        status.className = "status off";
      } else if (paused) {
        const mins = Math.ceil((local.pausedUntil - now) / 60000);
        status.textContent = `Paused (${mins} min left)`;
        status.className = "status paused";
      } else {
        status.textContent = "Active";
        status.className = "status on";
      }
      $("resume").style.display = paused ? "inline-block" : "none";
      $("pauseBtn").style.display = paused || now >= expiry ? "none" : "inline-block";

      const days = Math.max(0, Math.ceil((expiry - now) / 86400000));
      $("days").textContent = days;
      $("daysLabel").textContent = days === 1 ? "day until it turns off" : "days until it turns off";

      const today = new Date().toDateString();
      $("count").textContent = local.stats && local.stats.day === today ? local.stats.count : 0;

      if (document.activeElement !== $("extra")) $("extra").value = (sync.extraKeywords || []).join("\n");
      if (document.activeElement !== $("allow")) $("allow").value = (sync.allowHosts || []).join("\n");
    });
  });
}

$("save").addEventListener("click", () => {
  chrome.storage.sync.set(
    { extraKeywords: splitList($("extra").value), allowHosts: splitList($("allow").value) },
    () => { $("saved").textContent = "Saved"; setTimeout(() => ($("saved").textContent = ""), 1500); }
  );
});

$("pauseBtn").addEventListener("click", () => {
  $("pauseBox").style.display = "block";
  $("pauseInput").focus();
});

$("pauseConfirm").addEventListener("click", () => {
  if ($("pauseInput").value.trim().toLowerCase() !== PHRASE) {
    $("pauseInput").style.borderColor = "#e23b3b";
    return;
  }
  chrome.storage.local.set({ pausedUntil: Date.now() + 10 * 60 * 1000 }, () => {
    $("pauseBox").style.display = "none";
    $("pauseInput").value = "";
    render();
  });
});

$("resume").addEventListener("click", () => {
  chrome.storage.local.remove("pausedUntil", render);
});

chrome.storage.onChanged.addListener(render);
render();
