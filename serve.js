// MetaMask does not work on a double-clicked file, so serve the pages: node serve.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8000; // set PORT=8001 if 8000 is taken
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };

http.createServer((req, res) => {
  // Only files next to this script and inside sounds/ or art/ are served; the startsWith check blocks ../ tricks
  const url = new URL(req.url, "http://x").pathname, sub = /^\/(sounds|art)\//.test(url);
  const file = path.join(__dirname, sub ? url : path.basename(url) || "index.html");
  fs.readFile(file.startsWith(path.join(__dirname, sub ? url.split("/")[1] : "")) ? file : "", (err, data) => {
    if (err) { res.statusCode = 404; return res.end("not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "text/plain");
    res.end(data);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}`));
