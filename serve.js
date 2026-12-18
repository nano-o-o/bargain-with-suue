// MetaMask does not work on a double-clicked file, so serve the pages: node serve.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8000; // set PORT=8001 if 8000 is taken
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };

http.createServer((req, res) => {
  // export-art.html saves PNGs here. Off unless EXPORT_ART=1; the custom header makes other websites fail the browser's preflight check.
  if (req.method === "POST" && process.env.EXPORT_ART && req.headers["x-export"] && /^\/export\/art\/[\w\/-]+\.png$/.test(req.url)) {
    const chunks = [], file = path.join(__dirname, req.url.slice(8));
    return req.on("data", (c) => chunks.push(c)).on("end", () => {
      fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.concat(chunks)); res.end("ok");
    });
  }
  // Only files next to this script and inside sounds/ or art/ are served; the startsWith check blocks ../ tricks
  const url = new URL(req.url, "http://x").pathname, sub = /^\/(sounds|art)\//.test(url);
  const file = path.join(__dirname, sub ? url : path.basename(url) || "index.html");
  fs.readFile(file.startsWith(path.join(__dirname, sub ? url.split("/")[1] : "")) ? file : "", (err, data) => {
    if (err) { res.statusCode = 404; return res.end("not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "text/plain");
    res.end(data);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}`));
