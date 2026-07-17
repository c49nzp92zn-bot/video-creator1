var fs = require("fs");
var path = "C:/Users/lixiang/Documents/Codex/2026-07-14/new-chat/outputs/video-creator";
var h = fs.readFileSync(path + "/index.html", "utf8");

// The problematic line 882:
// value="'+(d.recordedAt?d.recordedAt.split("T")[0]:'")+'"></div>';
// The '"" is single-quote + double-quote inside a single-quoted JS string
// This breaks the parser because ' ends the string, then " is unexpected

// Find the exact line and fix it
var lines = h.split("\n");
for (var i = 0; i < lines.length; i++) {
  if (lines[i].indexOf("recordedAt") >= 0 && lines[i].indexOf("split") >= 0) {
    console.log("Found bad line at index", i, ":", lines[i]);
    // Replace the ternary with a safe version
    lines[i] = lines[i].replace(
      'd.recordedAt?d.recordedAt.split("T")[0]:\'")+',
      'd.recordedAt?d.recordedAt.split("T")[0]:"")+'
    );
    console.log("Fixed to:", lines[i]);
    break;
  }
}

var newH = lines.join("\n");
fs.writeFileSync(path + "/index.html", newH, "utf8");
console.log("Done. Total lines:", newH.split("\n").length);
