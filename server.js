// Tiny local server for previewing the site: node server.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = 5500;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm"
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(root, p);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end("Not found"); }
    const head = { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "Accept-Ranges": "bytes" };
    // byte ranges, so videos can be scrubbed
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    const from = m ? +m[1] : 0, to = m && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (m && from >= st.size) { res.writeHead(416, { "Content-Range": `bytes */${st.size}` }); return res.end(); }
    if (m) head["Content-Range"] = `bytes ${from}-${to}/${st.size}`;
    head["Content-Length"] = Math.max(0, to - from + 1);
    res.writeHead(m ? 206 : 200, head);
    if (!st.size) return res.end();
    const s = fs.createReadStream(file, { start: from, end: to });
    s.on("error", () => res.destroy());
    res.on("close", () => s.destroy());
    s.pipe(res);
  });
}).listen(port, () => {
  console.log("Website is running:");
  console.log(`  Version 1: http://localhost:${port}/`);
  console.log(`  Version 2: http://localhost:${port}/v2/`);
  console.log("Keep this window open. Close it to stop the server.");
});
