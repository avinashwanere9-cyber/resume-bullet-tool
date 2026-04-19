const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

function improveBullet(text) {
  const cleanedText = cleanBullet(text);
  const replacedText = cleanedText
    .replace(/\bhelped\b/gi, "Collaborated to")
    .replace(/\bworked\b/gi, "Executed")
    .replace(/\bmade\b/gi, "Developed");
  const polishedText = polishBullet(replacedText);
  const hasMetric = /\d/.test(polishedText);
  const impactPhrase = hasMetric
    ? "delivering measurable project impact"
    : "improving efficiency by X%";
  const actionText = removeEndingPeriod(polishedText);
  const actionPhrase = getActionPhrase(actionText);

  return [
    formatBullet(addMetricIfMissing(actionText)),
    formatBullet(`Streamlined team workflows by ${toGerundPhrase(actionPhrase)}, ${impactPhrase}`),
    formatBullet(`Partnered with team members to ${actionPhrase}, ${impactPhrase}`)
  ];
}

const server = http.createServer((req, res) => {

  if (req.method === "POST" && req.url === "/api/improve-bullet") {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const { bullet } = JSON.parse(body);

      if (!bullet || bullet.trim() === "") {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Please enter a resume bullet." }));
        return;
      }

      const results = improveBullet(bullet);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ improvedBullets: results }));
    });

    return;
  }

  let filePath = "./index.html";
  if (req.url === "/styles.css") filePath = "./styles.css";
  if (req.url === "/script.js") filePath = "./script.js";

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    let contentType = "text/html";
    if (filePath.endsWith(".css")) contentType = "text/css";
    if (filePath.endsWith(".js")) contentType = "text/javascript";

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });

});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

function cleanBullet(text) {
  return String(text)
    .replace(/\s+/g, " ")
    .replace(/^[-*]\s*/, "")
    .replace(/[.?!]+$/, "")
    .trim();
}

function addMetricIfMissing(text) {
  if (/\d/.test(text)) {
    return text;
  }

  return `${text}, improving efficiency by X%`;
}

function polishBullet(text) {
  return text
    .replace(/Collaborated to team make weekly reports faster/i, "Collaborated with team members to streamline weekly reporting")
    .replace(/Collaborated to team make reports faster/i, "Collaborated with team members to streamline reporting")
    .replace(/Collaborated to team/i, "Collaborated with team members to")
    .replace(/Collaborated to the team/i, "Collaborated with the team to")
    .replace(/Collaborated to create/i, "Collaborated to create")
    .replace(/Executed on a dashboard/i, "Executed dashboard analysis")
    .replace(/Executed on/i, "Executed")
    .replace(/Developed dashboard/i, "Developed a dashboard")
    .replace(/Developed onboarding checklist/i, "Developed an onboarding checklist")
    .replace(/Developed reports/i, "Developed reports")
    .replace(/reports faster/i, "reporting workflows")
    .trim();
}

function removeEndingPeriod(text) {
  return text.replace(/[.?!]+$/, "").trim();
}

function lowercaseFirst(text) {
  if (text === "") {
    return "";
  }

  return text.charAt(0).toLowerCase() + text.slice(1);
}

function getActionPhrase(text) {
  const lowerText = text.toLowerCase();
  const toIndex = lowerText.lastIndexOf(" to ");

  if (toIndex !== -1) {
    return text.slice(toIndex + 4);
  }

  return lowercaseFirst(text)
    .replace(/^executed\b/i, "execute")
    .replace(/^developed\b/i, "develop");
}

function toGerundPhrase(text) {
  return text
    .replace(/^streamline\b/i, "streamlining")
    .replace(/^execute\b/i, "executing")
    .replace(/^develop\b/i, "developing")
    .replace(/^collaborate\b/i, "collaborating");
}

function formatBullet(text) {
  return removeEndingPeriod(text).replace(/\s+/g, " ") + ".";
}
