# Resume Bullet Improver

A single-page website that sends resume bullets to a small Node.js backend. The backend returns mock improved bullets, so the app works without an API key.

The app generates three improved bullet variations, supports formal, strong, and concise tones, and lets you copy each result.

## Run It

1. Start the server:

```bash
npm start
```

2. Open `http://localhost:3000` in your browser.

No package install or API key is needed for this version because the backend uses built-in Node.js modules and local mock responses. Use Node.js 18 or newer.

## Project Parts

`index.html` creates the page structure. It has the heading, textarea, tone options, button, output box, and image section.

`styles.css` makes the page clean and responsive. It controls spacing, colors, panels, button states, the loading animation, result cards, and error messages.

`script.js` runs in the browser. It reads the textarea and selected tone, sends both to `/api/improve-bullet`, shows a loading animation, displays three clean one-line bullets, handles empty input messages, shows request errors, and manages the copy buttons.

`server.js` runs in Node.js. It serves the static files, accepts POST requests at `/api/improve-bullet`, validates the input and tone, and returns three mock bullet variations.

## Why The Backend Still Matters

Even without an external API, the request flow stays realistic:

```text
Browser -> Node.js backend -> Mock resume logic -> Node.js backend -> Browser
```

That makes it easy to replace the mock logic with a real API later without rewriting the frontend.
