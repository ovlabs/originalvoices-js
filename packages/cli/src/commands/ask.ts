import { Command } from "commander";
import * as client from "../client.js";
import { isJsonMode, printAskResult, printError, printJson } from "../output.js";

// The old named sizes, kept so existing scripts keep working.
const NAMED_SAMPLE_SIZES: Record<string, number> = {
  low: 10,
  medium: 25,
  high: 50,
  very_high: 100,
};

function parseSampleSize(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (value in NAMED_SAMPLE_SIZES) return NAMED_SAMPLE_SIZES[value];
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    printError("--sample-size must be a whole number, or low, medium, high or very_high.");
    process.exit(1);
  }
  return n;
}

type Media = NonNullable<client.AskQuestion["media"]>[number];

const MEDIA_TYPES: Record<string, Media["mediaType"]> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

// The API's limit per question; --media puts every file on every question.
const MAX_MEDIA = 4;

/** One --media value: a public https:// URL, or `label=url` to name the file. */
function parseMedia(value: string): Media {
  // A label is whatever comes before "=https://", unless that is itself part
  // of a URL (a plain URL with another URL in its query).
  const split = value.indexOf("=https://");
  const label = split > 0 && !value.slice(0, split).includes("://") ? value.slice(0, split).trim() : "";
  const uri = label ? value.slice(split + 1) : value;
  let path: string;
  try {
    const url = new URL(uri);
    if (url.protocol !== "https:") throw new Error("not https");
    path = url.pathname.toLowerCase();
  } catch {
    printError(`--media takes a public https:// URL, or label=url. Got: ${value}`);
    process.exit(1);
  }
  const mediaType = MEDIA_TYPES[path.slice(path.lastIndexOf("."))];
  if (!mediaType) {
    printError(
      `--media can't tell the type of ${uri}. The URL must end in .png, .jpg, .jpeg, .webp, .mp4 or .pdf.`
    );
    process.exit(1);
  }
  return { uri, mediaType, ...(label ? { label } : {}) };
}

export function registerAskCommand(program: Command): void {
  program
    .command("ask")
    .description("Ask questions to Digital Twins")
    .argument("<questions...>", "One or more questions to ask")
    .option("--audience <prompt>", "Audience description (e.g. 'women 25-35 in the US')")
    .option("--audience-id <id>", "Saved audience ID")
    .option("--study <id>", "Study ID: ask its participants")
    .option("--filter <filter>", "Narrow a study's participants, e.g. 'said price was the main barrier'")
    .option("--type <type>", "Question type: open or choices", "open")
    .option("--choices <items>", "Comma-separated choices (for --type choices)")
    .option("--multiple-choice", "Allow multiple selections (for choices type)")
    .option(
      "--media <url>",
      "Show Twins a file with every question: a public https:// URL of an image, video or PDF, or label=url. Repeat for more files",
      (value: string, files: Media[]) => {
        if (files.length === MAX_MEDIA) {
          printError(`--media takes at most ${MAX_MEDIA} files.`);
          process.exit(1);
        }
        return [...files, parseMedia(value)];
      },
      [] as Media[]
    )
    .option(
      "--sample-size <size>",
      "How many Twins answer: a number, or low (10), medium (25), high (50), very_high (100)"
    )
    .action(async (questions: string[], opts) => {
      try {
        const targets = [opts.audience, opts.audienceId, opts.study].filter(Boolean);
        if (targets.length !== 1) {
          printError("Provide exactly one of --audience, --audience-id or --study.");
          process.exit(1);
        }
        if (opts.filter && !opts.study) {
          printError("--filter only works with --study.");
          process.exit(1);
        }

        let choices: string[] | undefined;
        if (opts.type === "choices") {
          if (!opts.choices) {
            printError("--choices is required when using --type choices");
            process.exit(1);
          }
          choices = opts.choices.split(",").map((c: string) => c.trim());
        }

        const res = await client.ask({
          target: {
            audience: opts.audience,
            audienceId: opts.audienceId,
            studyId: opts.study,
          },
          // With --type choices, every question gets the same options; with
          // --media, the same files.
          questions: questions.map((question, i): client.AskQuestion => {
            const id = `q${i + 1}`;
            const media = opts.media.length ? { media: opts.media as Media[] } : {};
            return choices
              ? {
                  id,
                  type: "choice",
                  question,
                  choices,
                  isMultipleChoice: Boolean(opts.multipleChoice),
                  ...media,
                }
              : { id, type: "open", question, ...media };
          }),
          sampleSize: parseSampleSize(opts.sampleSize),
          filter: opts.filter,
        });

        if (isJsonMode()) return printJson(res);
        printAskResult(res);
      } catch (err) {
        if (err instanceof client.OVApiError) {
          if (isJsonMode()) {
            printJson({ error: err.code, message: err.message });
          } else {
            printError(`${err.message} (${err.code})`);
          }
          process.exit(1);
        }
        throw err;
      }
    });
}
