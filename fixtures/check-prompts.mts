/**
 * Runs every sample document through the real explanation prompt and prints a quality report.
 * Usage: npm run check:prompts            (all samples, English + Hindi)
 *        npm run check:prompts -- bank ta (one sample, any of the six languages)
 * Needs GROQ_API_KEY in .env.local. Uses real Groq tokens.
 */
import { isBusy, retryAfter } from "@/backend/groq";
import { analyzeDocument } from "@/backend/explain-document/analyze";
import { buildSample, SAMPLE_KEYS, type SampleKey } from "@/fixtures/samples";
import { locales, type Locale } from "@/shared/languages/locales";

process.loadEnvFile(".env.local");

const [onlySample, onlyLanguage] = process.argv.slice(2);
const samples = SAMPLE_KEYS.filter((key) => !onlySample || key === onlySample);
const runLanguages: Locale[] = onlyLanguage
  ? locales.filter((code) => code === onlyLanguage)
  : ["en", "hi"];

const sleep = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

async function run(sample: SampleKey, language: Locale) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const started = Date.now();
    try {
      const result = await analyzeDocument(buildSample(sample), language);
      return { result, seconds: (Date.now() - started) / 1000 };
    } catch (error) {
      if (!isBusy(error)) throw error;
      const wait = retryAfter(error) + 2;
      console.log(`  (Groq busy, waiting ${wait}s)`);
      await sleep(wait);
    }
  }
  throw new Error("Groq stayed busy");
}

let problems = 0;
for (const sample of samples) {
  for (const language of runLanguages) {
    const { result: a, seconds } = await run(sample, language);
    const quoted = [...a.keyPoints, ...a.deadlines, ...a.amounts, ...a.redFlags];
    const found = quoted.filter((item) => item.span).length;
    const datedWithoutIso = a.deadlines.filter((d) => d.date && !d.isoDate);

    console.log(
      `\n=== ${sample} · ${language} · ${seconds.toFixed(1)}s · ${a.promptVersion} · ${a.model}`,
    );
    console.log(`type: ${a.documentType} | category: ${a.category} | urgency: ${a.urgency.level}`);
    console.log(`summary: ${a.summary}`);
    console.log(
      `points ${a.keyPoints.length} · deadlines ${a.deadlines.length} · amounts ${a.amounts.length} · steps ${a.nextSteps.length} · red flags ${a.redFlags.length}`,
    );
    console.log(`quotes found in document: ${found}/${quoted.length}`);
    for (const d of a.deadlines)
      console.log(`  deadline: ${d.description} → ${d.isoDate ?? d.relativeText ?? "?"}`);
    for (const f of a.redFlags) console.log(`  red flag: ${f.issue}`);
    console.log(
      `professional: ${a.recommendedProfessional.type} [${a.recommendedProfessional.searchQuery}]`,
    );

    if (quoted.length && found / quoted.length < 0.7) {
      problems++;
      console.log("  ! fewer than 70% of quotes found");
    }
    if (datedWithoutIso.length) {
      // Not a failure: the guard dropped a date that wasn't in the deadline's own quote.
      console.log(
        `  note: dates dropped by the guard: ${datedWithoutIso.map((d) => d.date).join(", ")}`,
      );
    }
    const shown = JSON.stringify([
      a.summary,
      a.keyPoints.map((k) => k.explanation),
      a.partiesAndRefs,
    ]);
    if (/d(?:[s-‐-―]?d){8,}/u.test(shown.replace(/XXXXd{4}/g, ""))) {
      problems++;
      console.log("  ! an unmasked long number appears in the explanation");
    }
  }
}

console.log(problems ? `\n${problems} problem(s) found.` : "\nAll samples look fine.");
process.exitCode = problems ? 1 : 0;
