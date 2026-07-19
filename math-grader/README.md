# Math Solution Grader

A small web app for teachers. Upload a photo of a student's handwritten math
solution, paste in the correct answer plus a few acceptable solution paths, set
point values per rubric step, and Claude will:

- **Read the handwriting** with vision and transcribe it back so you can confirm the reading.
- **Walk the steps** and find exactly where the student first diverges from every acceptable path.
- **Classify the error** as one of: `sign error`, `misapplied distribution`, `order-of-operations slip`, `place value` (or `none` if the work never diverges).
- **Score against your point values**, giving follow-through (method) credit for later steps that are correct given the student's own earlier mistake.
- **Write one sentence** of specific, encouraging feedback.

## How it works

- `server.js` — an Express server that serves the frontend and exposes `POST /api/grade`. It sends the photo and your answer key to Claude (`claude-opus-4-8`) using vision, adaptive thinking, and **structured outputs**, so the grade always comes back as validated JSON.
- `public/index.html` — a single-page frontend (no build step) for entering the answer key, rubric, and photo, and viewing the graded breakdown.

The Anthropic API key stays server-side and is never exposed to the browser.

## Running it

```bash
cd math-grader
npm install

# Provide a credential (either works):
export ANTHROPIC_API_KEY=sk-ant-...
#   or run `ant auth login` and leave the variable unset

npm start
# open http://localhost:3000
```

Set `PORT` to change the port (defaults to `3000`).

## Grading model

- Steps that are correct earn full points.
- The **first** mathematically incorrect step is the divergence point and is
  classified into one of the four error categories.
- Steps after the divergence get **follow-through credit**: if a later step is
  done correctly given the student's own earlier mistake, it still earns its
  points. Only independently wrong steps lose points.
- A different-but-valid method that matches any acceptable path is **not** a
  divergence.

## Notes

- Supported image types: PNG, JPEG, GIF, WebP.
- Requests are capped at 12 MB; very large photos should be downsized before upload.
