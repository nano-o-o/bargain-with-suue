// MetaMask does not work on a double-clicked file, so serve the pages: node serve.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8000; // set PORT=8001 if 8000 is taken
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };

http.createServer((req, res) => {
  // basename blocks ../ tricks; only files next to this script (and in sounds/) are served
  const url = new URL(req.url, "http://x").pathname, name = path.basename(url) || "index.html";
  fs.readFile(path.join(__dirname, url.startsWith("/sounds/") ? "sounds" : "", name), (err, data) => {
    if (err) { res.statusCode = 404; return res.end("not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(name)] || "text/plain");
    res.end(data);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}`));
