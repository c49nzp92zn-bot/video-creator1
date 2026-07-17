var fs = require("fs");
var path = "C:/Users/lixiang/Documents/Codex/2026-07-14/new-chat/outputs/video-creator";
var html = fs.readFileSync(path + "/index.html", "utf8");

var sm = html.match(/<script>\n([\s\S]*?)\n<\/script>/);
var js = sm[1];

// Add mobile and sync functions before init()
var mobileAndSyncJs = `
// ===== 移动端适配 =====
function isMobile() {
  return window.innerWidth <= 768;
}

function updateBottomNav() {
  var tabs = document.querySelectorAll(".bottom-nav-tab");
  tabs.forEach(function(t) {
    t.classList.toggle("active", t.getAttribute("data-tab") === curTab);
  });
}

function switchMobileTab(tabId) {
  switchTab(tabId);
  updateBottomNav();
}

function toggleMobileMenu() {
  // Toggle desktop nav visibility on mobile
  var navTabs = document.getElementById("navTabs");
  if (navTabs.style.display === "none") {
    navTabs.style.display = "flex";
  } else {
    navTabs.style.display = "none";
  }
}

// ===== Toast 通知 =====
function showToast(msg, duration) {
  duration = duration || 2500;
  var toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.className = "toast show";
  setTimeout(function() {
    toast.className = "toast";
  }, duration);
}

// ===== GitHub Gist 同步 =====
var SYNC_KEY = "vcp_sync_config";

function loadSyncConfig() {
  try {
    var cfg = localStorage.getItem(SYNC_KEY);
    return cfg ? JSON.parse(cfg) : { token: "", gistId: "" };
  } catch(e) {
    return { token: "", gistId: "" };
  }
}

function saveSyncConfig(cfg) {
  localStorage.setItem(SYNC_KEY, JSON.stringify(cfg));
}

function updateSyncStatus(text, syncing) {
  var el = document.getElementById("syncStatus");
  if (el) el.textContent = text;
  var indicator = document.querySelector(".sync-indicator");
  if (indicator) {
    indicator.classList.toggle("syncing", !!syncing);
  }
}

function syncToCloud() {
  var cfg = loadSyncConfig();
  if (!cfg.token || !cfg.gistId) {
    showToast("请先配置 GitHub Token 和 Gist ID");
    openSettings();
    return;
  }
  updateSyncStatus("同步中...", true);
  var gistUrl = "https://api.github.com/gists/" + cfg.gistId;
  var payload = {
    description: "VideoCreator 数据备份",
    public: false,
    files: {
      "data.json": {
        content: JSON.stringify({
          ideas: store.ideas,
          scripts: store.scripts,
          published: store.published,
          videoData: store.videoData,
          trending: store.trending,
          syncedAt: new Date().toISOString()
        })
      }
    }
  };
  var req = new XMLHttpRequest();
  req.open("PATCH", gistUrl, true);
  req.setRequestHeader("Authorization", "token " + cfg.token);
  req.setRequestHeader("Content-Type", "application/json");
  req.onload = function() {
    if (req.status === 200) {
      updateSyncStatus("已同步 " + new Date().toLocaleTimeString("zh-CN"), false);
      showToast("✅ 同步成功！");
    } else {
      updateSyncStatus("同步失败: " + req.status, false);
      showToast("❌ 同步失败，请检查 Token");
    }
  };
  req.onerror = function() {
    updateSyncStatus("网络错误", false);
    showToast("❌ 网络错误");
  };
  req.send(JSON.stringify(payload));
}

function syncFromCloud() {
  var cfg = loadSyncConfig();
  if (!cfg.token || !cfg.gistId) {
    showToast("请先配置 GitHub Token 和 Gist ID");
    openSettings();
    return;
  }
  updateSyncStatus("下载中...", true);
  var gistUrl = "https://api.github.com/gists/" + cfg.gistId;
  var req = new XMLHttpRequest();
  req.open("GET", gistUrl, true);
  req.setRequestHeader("Authorization", "token " + cfg.token);
  req.onload = function() {
    if (req.status === 200) {
      try {
        var resp = JSON.parse(req.responseText);
        var dataFile = resp.files && resp.files["data.json"];
        if (dataFile) {
          var data = JSON.parse(dataFile.content);
          store.ideas = data.ideas || [];
          store.scripts = data.scripts || [];
          store.published = data.published || [];
          store.videoData = data.videoData || [];
          store.trending = data.trending || [];
          store.saveAll();
          renderMain();
          updateSyncStatus("已加载 " + new Date().toLocaleTimeString("zh-CN"), false);
          showToast("✅ 数据已同步！");
        } else {
          updateSyncStatus("Gist 格式错误", false);
          showToast("❌ Gist 中没有 data.json");
        }
      } catch(e) {
        updateSyncStatus("解析失败", false);
        showToast("❌ 数据解析失败");
      }
    } else {
      updateSyncStatus("下载失败: " + req.status, false);
      showToast("❌ 下载失败");
    }
  };
  req.onerror = function() {
    updateSyncStatus("网络错误", false);
    showToast("❌ 网络错误");
  };
  req.send();
}

function autoSync() {
  var cfg = loadSyncConfig();
  if (cfg.token && cfg.gistId) {
    syncToCloud();
  }
}

// ===== 导出/导入 =====
function doExport() {
  var data = JSON.stringify({
    ideas: store.ideas,
    scripts: store.scripts,
    published: store.published,
    videoData: store.videoData,
    trending: store.trending,
    exportedAt: new Date().toISOString()
  }, null, 2);
  var blob = new Blob([data], { type: "application/json" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "videocreator-backup-" + new Date().toISOString().split("T")[0] + ".json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("📤 导出成功！");
}

function doImport() {
  var input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var data = JSON.parse(ev.target.result);
        if (data.ideas) store.ideas = data.ideas;
        if (data.scripts) store.scripts = data.scripts;
        if (data.published) store.published = data.published;
        if (data.videoData) store.videoData = data.videoData;
        if (data.trending) store.trending = data.trending;
        store.saveAll();
        renderMain();
        showToast("📥 导入成功！");
      } catch(err) {
        showToast("❌ 文件格式错误");
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

// ===== 设置面板 =====
function openSettings() {
  var panel = document.getElementById("settingsPanel");
  var overlay = document.getElementById("settingsOverlay");
  if (panel) panel.classList.add("open");
  if (overlay) overlay.style.display = "block";
  var cfg = loadSyncConfig();
  var tokenInput = document.getElementById("ghToken");
  var gistInput = document.getElementById("ghGistId");
  if (tokenInput) tokenInput.value = cfg.token || "";
  if (gistInput) gistInput.value = cfg.gistId || "";
}

function closeSettings() {
  var panel = document.getElementById("settingsPanel");
  var overlay = document.getElementById("settingsOverlay");
  if (panel) panel.classList.remove("open");
  if (overlay) overlay.style.display = "none";
  // Save config on close
  var cfg = {
    token: document.getElementById("ghToken") ? document.getElementById("ghToken").value : "",
    gistId: document.getElementById("ghGistId") ? document.getElementById("ghGistId").value : ""
  };
  saveSyncConfig(cfg);
  if (cfg.token && cfg.gistId) {
    updateSyncStatus("已配置", false);
    showToast("⚙️ 设置已保存");
  }
}

function doSync() {
  var cfg = loadSyncConfig();
  if (!cfg.token || !cfg.gistId) {
    showToast("请先填写 Token 和 Gist ID");
    return;
  }
  // First try to pull, then push
  syncFromCloud();
  setTimeout(function() {
    syncToCloud();
  }, 1000);
}

// Auto-sync on page load
(function() {
  var cfg = loadSyncConfig();
  if (cfg.token && cfg.gistId) {
    updateSyncStatus("已配置，等待同步...", false);
    // Auto load from cloud
    setTimeout(function() {
      syncFromCloud();
    }, 500);
  }
})();

// Auto-save to cloud on any data change
var origSaveAll = store.saveAll;
store.saveAll = function() {
  origSaveAll.call(store);
  // Debounced auto-sync
  if (window._syncTimer) clearTimeout(window._syncTimer);
  window._syncTimer = setTimeout(function() {
    var cfg = loadSyncConfig();
    if (cfg.token && cfg.gistId) {
      syncToCloud();
    }
  }, 3000);
};
`;

// Insert before init() call
var initIdx = js.lastIndexOf("init();");
if (initIdx >= 0) {
  js = js.substring(0, initIdx) + "\n" + mobileAndSyncJs + "\n" + js.substring(initIdx);
}

// Rebuild HTML
var headPart = html.substring(0, html.indexOf("<script>"));
var bodyPart = html.substring(html.indexOf("</script>") + 9);
var newHtml = headPart + "<script>\n" + js + "\n</script>\n" + bodyPart;

fs.writeFileSync(path + "/index.html", newHtml, "utf8");
console.log("Mobile + Sync JS added. Total HTML size:", newHtml.length);
