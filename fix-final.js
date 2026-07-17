var fs = require("fs");
var path = "C:/Users/lixiang/Documents/Codex/2026-07-14/new-chat/outputs/video-creator";
var h = fs.readFileSync(path + "/index.html", "utf8");

// The problem: line 882 has:
// '...(d.recordedAt?d.recordedAt.split("T")[0]:'")+'
// The '"" is a single-quote inside a single-quoted string, breaking JS
// Fix: use "" instead of '' for the empty string fallback
var old = "':\")+'";
var idx = h.indexOf(old);
if (idx >= 0) {
  console.log("Found bad pattern at:", idx);
  console.log("Context:", h.substring(idx - 40, idx + 20));
  var fixed = h.replace(old, '":"' + '"');
  fs.writeFileSync(path + "/index.html", fixed, "utf8");
  console.log("Fixed!");
} else {
  console.log("Pattern not found, searching for alternatives...");
  var lines = h.split("\n");
  lines.forEach(function(l, i) {
    if (l.indexOf("recordedAt") >= 0 && l.indexOf("split") >= 0) {
      console.log("Line " + (i+1) + ":", l);
    }
  });
}
