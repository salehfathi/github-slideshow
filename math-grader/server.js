import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
// Handwriting photos can be a few MB once base64-encoded.
app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(__dirname, "public")));

const client = new Anthropic(); // reads ANTHROPIC_API_KEY (or an `ant auth login` profile)

const MODEL = "claude-opus-4-8";

// The four error categories the teacher asked us to classify against, plus
// "none" for work that never diverges from a correct path.
const ERROR_CATEGORIES = [
  "sign error",
  "misapplied distribution",
  "order-of-operations slip",
  "place value",
  "none",
];

// Structured-output schema. The API guarantees the model's response validates
// against this, so the frontend can trust the shape.
const GRADE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    transcription: {
      type: "string",
      description:
        "A faithful transcription of the student's handwritten work, line by line, so the teacher can confirm the reading.",
    },
    steps: {
      type: "array",
      description:
        "One entry per rubric step, in order, scoring the student's work against that step.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          step_number: { type: "integer" },
          rubric_description: {
            type: "string",
            description: "The teacher's description of what this step should accomplish.",
          },
          student_work: {
            type: "string",
            description: "What the student actually wrote for this step, or a note if it is missing.",
          },
          is_correct: { type: "boolean" },
          points_possible: { type: "number" },
          points_awarded: {
            type: "number",
            description:
              "Points earned. Give follow-through (method) credit: a step that is valid given the student's own earlier mistake still earns its points.",
          },
        },
        required: [
          "step_number",
          "rubric_description",
          "student_work",
          "is_correct",
          "points_possible",
          "points_awarded",
        ],
      },
    },
    divergence: {
      type: "object",
      additionalProperties: false,
      properties: {
        occurred: {
          type: "boolean",
          description: "True if the student first departs from every acceptable solution path at some point.",
        },
        step_number: {
          type: "integer",
          description: "The rubric step where the student first diverges, or 0 if there is no divergence.",
        },
        explanation: {
          type: "string",
          description: "A precise, plain-language description of exactly where and how the student diverged.",
        },
      },
      required: ["occurred", "step_number", "explanation"],
    },
    error_classification: {
      type: "string",
      enum: ERROR_CATEGORIES,
      description:
        "The category of the divergence. Use 'none' only when the student never diverges from an acceptable path.",
    },
    total_points_awarded: { type: "number" },
    total_points_possible: { type: "number" },
    feedback: {
      type: "string",
      description:
        "Exactly one sentence of specific, encouraging feedback naming what the student did well and the one concrete thing to fix.",
    },
  },
  required: [
    "transcription",
    "steps",
    "divergence",
    "error_classification",
    "total_points_awarded",
    "total_points_possible",
    "feedback",
  ],
};

const SYSTEM_PROMPT = `You are a patient, precise math teacher's grading assistant.

You are given a photo of a student's handwritten math solution, the correct final answer, two or three acceptable solution paths, and a point-valued rubric of steps.

Do all of the following, carefully:
1. Read the handwriting from the image and transcribe it faithfully, line by line. If a symbol is ambiguous, choose the reading that is most mathematically consistent with the surrounding work, but do not invent steps the student did not write.
2. Walk the student's steps in order and compare them against the acceptable solution paths.
3. Find the FIRST point where the student diverges from every acceptable path. "Divergence" means the first mathematically incorrect step, not merely a different-but-valid method. If the student's approach matches any one acceptable path, it is not a divergence.
4. Classify the divergence using EXACTLY ONE of these categories: "sign error", "misapplied distribution", "order-of-operations slip", "place value". If the student never diverges from an acceptable path, use "none". Pick the single category that best matches the root cause of the first error.
5. Score against the rubric point values. Award full points for steps that are correct. At the divergence step, award partial or zero points as appropriate. For steps AFTER the divergence, give follow-through (method) credit: if a later step is performed correctly given the student's own earlier mistake, it still earns its points — only withhold points for steps that are independently wrong.
6. Write exactly ONE sentence of specific, encouraging feedback. Name something concrete the student did well and the single most important thing to fix. Keep it warm and actionable.

Be accurate and fair. When the handwriting is genuinely unreadable at a step, say so in that step's student_work rather than guessing a grade.`;

function buildUserContent({ imageDataUrl, problem, correctAnswer, solutionPaths, rubric }) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s.exec(imageDataUrl || "");
  if (!match) {
    throw new Error("Image must be a base64 data URL (image/png, image/jpeg, image/gif, or image/webp).");
  }
  const [, mediaType, base64Data] = match;

  const rubricText = rubric
    .map(
      (s, i) =>
        `  Step ${i + 1} (${s.points} point${s.points === 1 ? "" : "s"}): ${s.description}`,
    )
    .join("\n");

  const pathsText = solutionPaths
    .map((p, i) => `Acceptable path ${i + 1}:\n${p}`)
    .join("\n\n");

  const brief = [
    problem ? `Problem:\n${problem}` : null,
    `Correct final answer:\n${correctAnswer}`,
    pathsText,
    `Point-valued rubric (score against these exact steps and points):\n${rubricText}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return [
    {
      type: "image",
      source: { type: "base64", media_type: mediaType, data: base64Data },
    },
    {
      type: "text",
      text: `Grade the handwritten solution in the image above using the following.\n\n${brief}`,
    },
  ];
}

app.post("/api/grade", async (req, res) => {
  try {
    const { imageDataUrl, problem, correctAnswer, solutionPaths, rubric } = req.body || {};

    if (!imageDataUrl) return res.status(400).json({ error: "Please upload a photo of the student's work." });
    if (!correctAnswer || !correctAnswer.trim())
      return res.status(400).json({ error: "Please provide the correct answer." });

    const paths = (solutionPaths || []).map((p) => (p || "").trim()).filter(Boolean);
    if (paths.length < 1)
      return res.status(400).json({ error: "Please provide at least one acceptable solution path." });

    const steps = (rubric || [])
      .map((s) => ({ description: (s.description || "").trim(), points: Number(s.points) }))
      .filter((s) => s.description && Number.isFinite(s.points));
    if (steps.length < 1)
      return res.status(400).json({ error: "Please add at least one rubric step with a point value." });

    const content = buildUserContent({
      imageDataUrl,
      problem,
      correctAnswer,
      solutionPaths: paths,
      rubric: steps,
    });

    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 8000,
      thinking: { type: "adaptive" },
      output_config: { format: { type: "json_schema", schema: GRADE_SCHEMA } },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });

    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") {
      return res.status(422).json({ error: "The request was declined by safety filters. Try a different image." });
    }

    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock) {
      return res.status(502).json({ error: "The model did not return a gradable result. Please try again." });
    }

    let grade;
    try {
      grade = JSON.parse(textBlock.text);
    } catch {
      return res.status(502).json({ error: "Could not parse the grading result. Please try again." });
    }

    res.json({ grade });
  } catch (err) {
    console.error("Grading failed:", err);
    const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
    res.status(status).json({ error: err?.message || "Something went wrong while grading." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Math Solution Grader running at http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log("Note: ANTHROPIC_API_KEY is not set. Set it (or run `ant auth login`) before grading.");
  }
});
