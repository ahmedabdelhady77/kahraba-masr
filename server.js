const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";
const manifestPath = path.join(__dirname, "manifest_and_reconciliation.json");

function loadManifest() {
  try {
    const raw = fs.readFileSync(manifestPath, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    return {
      system: "كهربا مصر",
      version: "v24.0",
      status: "manifest_missing_or_invalid",
      error: err.message
    };
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (urlPath === "/health") {
    res.writeHead(200);
    res.end(
      JSON.stringify(
        {
          ok: true,
          service: "kahraba-masr-v24",
          port: PORT,
          timestamp: new Date().toISOString()
        },
        null,
        2
      )
    );
    return;
  }

  if (urlPath === "/api/reconciliation" || urlPath === "/") {
    const data = loadManifest();
    res.writeHead(200);
    res.end(JSON.stringify(data, null, 2));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ ok: false, error: "Not Found", path: urlPath }, null, 2));
});

server.listen(PORT, HOST, () => {
  console.log(`Kahraba Masr v24 server listening on http://${HOST}:${PORT}`);
});
