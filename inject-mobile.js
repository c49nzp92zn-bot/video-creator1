var fs = require("fs");
var path = "C:/Users/lixiang/Documents/Codex/2026-07-14/new-chat/outputs/video-creator";
var html = fs.readFileSync(path + "/index.html", "utf8");
var css = fs.readFileSync(path + "/style.css", "utf8");

// Replace CSS in HTML
var cssStart = html.indexOf("<style>");
var cssEnd = html.indexOf("</style>");
var newHtml = html.substring(0, cssStart + 7) + css + html.substring(cssEnd);

// Add mobile-specific HTML elements
var bodyStart = newHtml.indexOf("<body>");
var appDiv = newHtml.indexOf('<div id="app">');

// Insert hamburger button and bottom nav after <body>
var mobileElements = `
<div class="hamburger-btn" onclick="toggleMobileMenu()" title="菜单">☰</div>
<nav class="bottom-nav">
  <div class="bottom-nav-inner">
    <button class="bottom-nav-tab active" data-tab="dashboard" onclick="switchMobileTab('dashboard')">
      <span class="nav-icon">📊</span>
      <span>首页</span>
    </button>
    <button class="bottom-nav-tab" data-tab="ideas" onclick="switchMobileTab('ideas')">
      <span class="nav-icon">💡</span>
      <span>灵感</span>
    </button>
    <button class="bottom-nav-tab" data-tab="scripts" onclick="switchMobileTab('scripts')">
      <span class="nav-icon">📝</span>
      <span>脚本</span>
    </button>
    <button class="bottom-nav-tab" data-tab="published" onclick="switchMobileTab('published')">
      <span class="nav-icon">🔗</span>
      <span>发布</span>
    </button>
    <button class="bottom-nav-tab" data-tab="review" onclick="switchMobileTab('review')">
      <span class="nav-icon">📈</span>
      <span>复盘</span>
    </button>
    <button class="bottom-nav-tab" data-tab="trending" onclick="switchMobileTab('trending')">
      <span class="nav-icon">🔥</span>
      <span>爆款</span>
    </button>
    <button class="bottom-nav-tab" data-tab="kanban" onclick="switchMobileTab('kanban')">
      <span class="nav-icon">📋</span>
      <span>看板</span>
    </button>
  </div>
</nav>
<div class="sync-indicator" onclick="openSettings()" title="数据同步">🔄 同步</div>
<div class="settings-panel" id="settingsPanel">
  <button class="close-btn" onclick="closeSettings()">✕</button>
  <h3>⚙️ 数据同步设置</h3>
  <div class="setting-item">
    <label>GitHub Token</label>
    <input id="ghToken" class="input" type="password" placeholder="ghp_xxxxxxxxxxxx" />
  </div>
  <div class="setting-item">
    <label>Gist ID</label>
    <input id="ghGistId" class="input" type="text" placeholder="粘贴 Gist ID" />
  </div>
  <div class="setting-item">
    <label>同步状态</label>
    <p id="syncStatus" style="font-size:12px;color:var(--text-light)">未连接</p>
  </div>
  <button class="sync-btn" onclick="doSync()">🔄 立即同步</button>
  <button class="sync-btn" onclick="doExport()" style="background:var(--accent-blue);margin-top:8px">📤 导出数据</button>
  <button class="sync-btn" onclick="doImport()" style="background:var(--accent-green);margin-top:8px">📥 导入数据</button>
</div>
<div class="toast" id="toast"></div>
<div id="settingsOverlay" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.3);z-index:299" onclick="closeSettings()"></div>
`;

var afterBody = newHtml.indexOf("<div id=\"app\">");
var afterApp = newHtml.indexOf("</div>\n<script>");

// Insert mobile elements before <script>
var beforeScript = newHtml.substring(0, afterApp + 6);
var afterScript = newHtml.substring(afterApp + 6);
newHtml = beforeScript + mobileElements + afterScript;

fs.writeFileSync(path + "/index.html", newHtml, "utf8");
console.log("HTML updated with mobile elements. Size:", newHtml.length);
