var fs = require("fs");
var path = "C:/Users/lixiang/Documents/Codex/2026-07-14/new-chat/outputs/video-creator";
var h = fs.readFileSync(path + "/index.html", "utf8");

// Find the @media (max-width: 768px) block and add the missing rules
var mediaIdx = h.indexOf("@media (max-width: 768px)");
if (mediaIdx >= 0) {
  var mediaEnd = h.indexOf("}", mediaIdx);
  // Find the closing } of the media query (need to count braces)
  var braceCount = 1;
  var pos = mediaEnd + 1;
  while (braceCount > 0 && pos < h.length) {
    if (h[pos] === "{") braceCount++;
    if (h[pos] === "}") braceCount--;
    pos++;
  }
  var mediaEndReal = pos - 1;
  
  // Insert new rules before the closing }
  var newRules = `
  .bottom-nav { display: block !important; }
  .hamburger-btn { display: block !important; }
  .sync-indicator { display: block !important; }
  .modal { max-width: 100vw; max-height: 90vh; border-radius: 12px 12px 0 0; margin: auto; margin-bottom: 0; }
  .kanban-cards { flex-direction: row !important; flex-wrap: wrap; }
  .kanban-card { width: calc(50% - 4px) !important; margin: 2px; }`;
  
  h = h.substring(0, mediaEndReal) + newRules + h.substring(mediaEndReal);
  fs.writeFileSync(path + "/index.html", h, "utf8");
  console.log("Fixed media query. Inserted rules before position", mediaEndReal);
} else {
  console.log("@media not found!");
}
