const bulletInput = document.querySelector("#bullet-input");
const improveButton = document.querySelector("#improve-button");
const outputBox = document.querySelector("#output-box");
const exampleButtons = document.querySelectorAll(".example-button");

async function improveBullet() {
  const originalBullet = bulletInput.value.trim();
  const selectedTone = document.querySelector("input[name='tone']:checked").value;

  if (originalBullet === "") {
    showMessage("Please enter a resume bullet before improving it.", "notice");
    return;
  }

  improveButton.disabled = true;
  improveButton.textContent = "Improving...";
  showLoadingState();
  outputBox.classList.remove("ready");
  outputBox.classList.remove("error");
  outputBox.classList.remove("notice");

  try {
    const response = await fetch("/api/improve-bullet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        bullet: originalBullet,
        tone: selectedTone
      })
    });

    const data = await readResponseJson(response);

    if (!response.ok) {
      throw new Error(data.error || "The improvement service is unavailable. Please try again.");
    }

    if (!Array.isArray(data.improvedBullets)) {
      throw new Error("The server did not return bullet variations.");
    }

    showResults(data.improvedBullets);
    outputBox.classList.remove("notice");
    outputBox.classList.add("ready");
  } catch (error) {
    showMessage(error.message, "error");
  } finally {
    improveButton.disabled = false;
    improveButton.textContent = "Improve Bullet";
  }
}

async function readResponseJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function showMessage(message, type) {
  outputBox.textContent = message;
  outputBox.classList.remove("ready");
  outputBox.classList.remove("error");
  outputBox.classList.remove("notice");

  if (type) {
    outputBox.classList.add(type);
  }
}

function showLoadingState() {
  outputBox.innerHTML = "";
  outputBox.classList.remove("ready");
  outputBox.classList.remove("error");
  outputBox.classList.remove("notice");

  const loadingState = document.createElement("div");
  loadingState.className = "loading-state";

  const loader = document.createElement("div");
  loader.className = "loader";
  loader.setAttribute("aria-hidden", "true");

  const loadingText = document.createElement("span");
  loadingText.textContent = "Generating three polished bullet options...";

  loadingState.append(loader, loadingText);
  outputBox.append(loadingState);
}

function showResults(improvedBullets) {
  outputBox.innerHTML = "";
  const cleanBullets = improvedBullets
    .map(cleanOneLineBullet)
    .filter(Boolean);

  if (cleanBullets.length === 0) {
    throw new Error("No bullet options were generated.");
  }

  cleanBullets.forEach((bullet, index) => {
    const resultItem = document.createElement("article");
    resultItem.className = "result-item";

    const resultText = document.createElement("p");
    resultText.className = "result-text";
    resultText.textContent = bullet;

    const copyButton = document.createElement("button");
    copyButton.className = "copy-button";
    copyButton.type = "button";
    copyButton.textContent = "Copy";
    copyButton.setAttribute("aria-label", `Copy option ${index + 1}`);
    copyButton.addEventListener("click", () => copyBullet(bullet, copyButton));

    resultItem.append(resultText, copyButton);
    outputBox.append(resultItem);
  });
}

function cleanOneLineBullet(bullet) {
  const cleanText = String(bullet)
    .replace(/\s+/g, " ")
    .replace(/^[-*]\s*/, "")
    .replace(/[.?!]+$/, "")
    .trim();

  if (cleanText === "") {
    return "";
  }

  return `- ${cleanText}.`;
}

async function copyBullet(bullet, button) {
  try {
    await navigator.clipboard.writeText(bullet);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }

  setTimeout(() => {
    button.textContent = "Copy";
  }, 1600);
}

improveButton.addEventListener("click", improveBullet);

exampleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    bulletInput.value = button.textContent;
    bulletInput.focus();
    showMessage("Example added. Click Improve Bullet when ready.", "notice");
  });
});
