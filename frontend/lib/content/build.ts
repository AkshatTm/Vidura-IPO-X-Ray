// Copy for /build, /how-it-works, /lab and /about. Numbers are not typed here: they come from
// buildStats.json, which scripts/build_story.py writes from eval_results/.
import stats from "./buildStats.json";

export const BUILD_STATS = stats;

const n = (x: number) => x.toLocaleString("en-IN");
const pct = (x: number) => `${Math.round(x * 100)}%`;
const s = stats;
const droppedTotal = s.teacher.total - s.teacher.kept;

export const LINKS = {
  github: "https://github.com/AkshatTm",
  repo: "https://github.com/AkshatTm/Vidura-IPO-X-Ray",
  linkedin: "https://www.linkedin.com/in/akshattm/",
  huggingface: "https://huggingface.co/AkshatTm",
  email: "akshattmofficial@gmail.com",
} as const;

export const CATEGORY_LABELS: Record<keyof typeof stats.teacher.categories, string> = {
  operations: "Operations",
  market_macro: "Market and economy",
  regulatory: "Regulation",
  financial: "Financial",
  promoters_governance: "Promoters",
  customers_suppliers: "Customers, suppliers",
  technology_data: "Technology and data",
  debt_liquidity: "Debt",
  legal_litigation: "Legal cases",
  competition: "Competition",
};

export const BUILD = {
  title: "How I built it",
  hero: "I taught three small models to read IPO filings",
  sub: `I wanted a laptop with a 4 GB graphics card to read a 600-page filing with care. So I borrowed a 31B model once, on a data-centre GPU, and fine-tuned three small transformers. The Colab bill was ${s.compute.used.toFixed(1)} compute units, rejected models included.`,
  fieldLabel: "From 12,000 risk factors to a training set",
  field: [
    {
      h: `${n(s.teacher.total)} risks, one point each`,
      b: "These came out of the risk chapters of past IPO filings. None of them had a label, and I was not going to write that many by hand.",
    },
    {
      h: "Gemma reads every one",
      b: "Gemma 4 31B ran in full bf16 precision on an NVIDIA RTX PRO 6000 Blackwell with 96 GB of memory. For each risk it gave a category, a seriousness level and a plain-English rewrite.",
    },
    {
      h: `${n(droppedTotal)} answers thrown away`,
      b: `Code checked every answer. ${n(s.teacher.dropped.duplicate)} were duplicates, ${n(s.teacher.dropped.certainty_changed)} turned a "may" into a certainty or the reverse, ${n(s.teacher.dropped.number_mismatch)} had a number that was not in the original, and the rest were broken JSON or advice.`,
    },
    {
      h: `${n(s.teacher.kept)} clean rows`,
      b: "Ten categories, very uneven. Competition has a seventh as many examples as operations, so the classifier's loss is weighted by class.",
    },
    {
      h: "Some companies stay hidden",
      b: `The bright points are ${n(s.classifier.dev)} rows held back to score the classifier. The split is by company, so it is never scored on a company it trained on.`,
    },
  ],
  flow: {
    h: "Two sources of labels, three models",
    b: [
      "Gemma taught the risk classifier and the student. The extractor learned a different way. Rules read the fixed sentence on a prospectus cover, then the same values were searched for deeper in the document, which produced thousands of question and answer pairs with nobody labelling them.",
      "I chose Gemma in a blind bake-off. Three models rewrote the same risks. A separate AI rater scored them without knowing which model wrote what, and I reviewed its ratings. Gemma kept the meaning in 49 of 50, against 45 and 44 for the two Qwen models.",
    ],
    label:
      "Diagram: IPO filings go two ways. Cover-page rules make 4,047 weak labels that train the extractor. 12,000 risk factors go to Gemma 31B, then through checks, and the 10,892 clean labels train the risk classifier and the student. All three models run on a laptop.",
  },
  models: {
    h: "The three models",
    link: "See every score on the Models page",
  },
  ledger: {
    h: `${s.compute.used.toFixed(1)} compute units, start to finish`,
    b: `Colab sells GPU time in compute units, and I had 200. A G4 runtime (the 96 GB Blackwell card) uses about 8.9 an hour. I read the balance before and after every session, so this is what each decision cost.`,
    note: "The teacher row includes drafting two test sets in the same session. The extractor and the base classifier trained on Kaggle's free GPUs, which do not use compute units.",
    start: "Balance at the start",
    end: "Left over",
  },
  outcome: {
    setup: "Setup",
    decision: "Picked the teacher",
    shipped: "In the product",
    rejected: "Measured, not shipped",
  } as Record<string, string>,
  dropped: {
    h: "What I trained and then dropped",
    b: "Nearly half the units went on two bigger models that lost to the smaller ones.",
    rows: [
      {
        what: "Qwen3-8B student",
        result: `Twice the size, and ${s.student.gold50.student8b} of 50 rewrites passed the checks. The 4B passed ${s.student.gold50.student}.`,
      },
      {
        what: "DeBERTa-v3-large",
        result: `Macro-F1 ${s.classifier.largeF1.toFixed(3)} against ${s.classifier.f1.toFixed(3)} for the base model. That is inside the noise, and it missed more of the severe risks.`,
      },
      { what: "int8 classifier", result: "Smaller file, wrong answers. At default settings it agreed with the original on 5% of rows." },
      { what: "Extractor v2", result: "More training data made it better at copying my rules and worse on values I had checked by hand." },
    ],
  },
  software: {
    h: "Most of the project is ordinary software",
    b: "The models are a small part of the code. The rest had to survive 600-page PDFs, dropped connections and a laptop with little memory to spare.",
    items: [
      { h: "A pipeline that resumes", b: "An upload runs through 14 stages. Each one saves its output, so a job that dies at stage nine restarts at stage nine." },
      { h: "Progress that survives a bad connection", b: "Stages stream to the browser as server-sent events. After a drop, the browser asks for everything since the last event it saw." },
      { h: "A cache that knows when it is wrong", b: "A report is reused only if the file hash, the pipeline version and the model files all match." },
      { h: "One API contract", b: "FastAPI writes the OpenAPI file and the TypeScript types are generated from it. CI fails if the two drift apart." },
      { h: "Number checks without a model", b: "₹800 crore and ₹8,000 million are the same amount. Plain code does that conversion, and property tests try to break it." },
      { h: "A test set the models never saw", b: "A test in CI reads the training manifests and fails if an IPO from the test set appears in any of them." },
    ],
  },
  agents: {
    h: "Built with AI agents, in about five weeks",
    b: [
      "I built Vidura with AI coding agents, and that is why one student could finish it between 30 September and 3 November 2026. Claude Code did most of the coding. For the last stretch Gemini worked in parallel on its own branch.",
      "The agents could not talk to each other, so I ran them like a small team. A written contract said who owned which folder and the exact format of every file they handed over. They left each other notes in the repository.",
      "My part was the goal, the specs, the choices between options, the Colab runs and checking the test sets. The parallel stretch trained no new model, because I cut that plan to finish the product.",
    ],
    label:
      "Diagram: Akshat sets goals, specs and decisions in a written contract. Claude Code works on the product branch and Gemini on labels and training. They exchange notes in the repository, and both pass tests and CI before the main branch.",
  },
  honest: {
    h: "What I can and can't claim",
    items: [
      `The student kept the meaning in ${pct(s.student.human.student.faithful)} of 50 rewrites. The untuned model managed ${pct(s.student.human.base.faithful)} and Gemma ${pct(s.student.human.teacher.faithful)}. I was the only rater.`,
      "I have not tested Vidura against hosted frontier models. I planned to and ran out of time.",
      "Plain rules beat the student at reading facts and red flags, so the product uses rules for both.",
      "The test sets are small. AI drafted part of them and I checked the drafts.",
    ],
  },
  closing: { h: "Read the long version", b: "The repository has the training notebooks, the result files and a log of every decision.", repo: "Code on GitHub", weights: "Models on Hugging Face" },
} as const;

export const MODELS = {
  title: "The models",
  sub: "Three fine-tuned transformers, one borrowed teacher, and every score I have, including the bad ones.",
  scaleNote: "Volumes are to scale by number of parameters.",
  scaleLabel: "Gemma 31B drawn beside the student, the classifier and the extractor, with volumes in proportion to their parameter counts.",
  cards: [
    {
      id: "extractor",
      name: "Extractor",
      base: "DeBERTa-v3-base, 184M parameters",
      job: "Finds a fact, such as the issue size, inside a page of legal text.",
      rows: [
        ["Labels", `${n(s.extractor.train)} examples made by rules`],
        ["Training", "Full fine-tune, 3 seeds, Kaggle GPUs"],
        ["Runs", "Offline, as a cross-check on the showcase IPOs"],
      ],
      chart: {
        title: "Facts read correctly with the cover page hidden",
        max: 1,
        bars: [
          { label: "Rules", v: s.extractor.ladder.rules.body, show: pct(s.extractor.ladder.rules.body) },
          { label: "Before fine-tuning", v: s.extractor.ladder.qa_pretrained.body, show: pct(s.extractor.ladder.qa_pretrained.body) },
          { label: "After", v: s.extractor.ladder.qa_finetuned.body, show: pct(s.extractor.ladder.qa_finetuned.body), main: true },
        ],
      },
      note: `With the cover page visible, rules win: ${pct(s.extractor.ladder.rules.full)} against ${pct(s.extractor.ladder.qa_finetuned.full)}. Uploads use the rules.`,
    },
    {
      id: "classifier",
      name: "Risk classifier",
      base: "DeBERTa-v3-base, 184M parameters",
      job: "Puts each risk in one of ten categories and gives it a seriousness band.",
      rows: [
        ["Labels", `${n(s.classifier.train)} risks labelled by Gemma 31B`],
        ["Training", "Full fine-tune, 3 seeds, Kaggle T4"],
        ["Runs", "On the CPU, through ONNX"],
      ],
      chart: {
        title: "Macro-F1 on companies it never saw",
        max: 1,
        bars: [
          { label: "Word counts", v: s.classifier.tfidf, show: s.classifier.tfidf.toFixed(3) },
          { label: "Large version", v: s.classifier.largeF1, show: s.classifier.largeF1.toFixed(3) },
          { label: "Shipped", v: s.classifier.f1, show: s.classifier.f1.toFixed(3), main: true },
        ],
      },
      note: `The gain over word counts is three points. On 150 risks I checked by hand it averages ${s.classifier.gold.toFixed(3)} over three seeds.`,
    },
    {
      id: "student",
      name: "Student",
      base: "Qwen3-4B-Instruct, 4B parameters",
      job: "Rewrites risks in plain English and writes the chat answers.",
      rows: [
        ["Labels", `${n(s.student.train)} rewrites by Gemma 31B`],
        ["Training", "LoRA r=16, Colab G4, 11.5 compute units"],
        ["Runs", `On a 4 GB laptop GPU, as a ${(s.student.ggufMb / 1000).toFixed(1)} GB file`],
      ],
      chart: {
        title: "Rewrites that pass every check, out of 50",
        max: 50,
        bars: [
          { label: "Before fine-tuning", v: s.student.gold50.base, show: String(s.student.gold50.base) },
          { label: "8B version", v: s.student.gold50.student8b, show: String(s.student.gold50.student8b) },
          { label: "Shipped", v: s.student.gold50.student, show: String(s.student.gold50.student), main: true },
        ],
      },
      note: "The checks cover numbers, certainty, length and advice wording. They do not catch every change in meaning.",
    },
  ],
  resultsH: "All results",
  resultsB: "Measured on IPOs the models never trained on. Each table is drawn from a result file in the repository.",
} as const;

export const HOW = {
  hero: "What happens to a 600-page filing",
  sub: "You upload a PDF. Vidura takes it apart, checks what it finds and builds a report where every number points to a page.",
  stageLabel: "How Vidura reads a filing",
  stage: [
    { h: "Read every word", b: "A PDF stores characters and positions, with no idea of a paragraph. Vidura keeps the box around every word, which is how it can highlight the source of a number later." },
    { h: "Find the chapters", b: "The contents page and the headings give the risk factors, the offer, the share capital and the financial tables." },
    { h: "Pick out the facts", b: "Rules read the price band, the issue size and three years of accounts. They know that Indian filings switch between lakh, crore and million. Then 13 red-flag checks run on the results." },
    { h: "Sort the risks", b: "The risk chapter is split into separate risks. A fine-tuned DeBERTa gives each one a category and a seriousness band, and a search through 440 past IPOs marks the unusual ones." },
    { h: "Write the report", b: "A fine-tuned Qwen3-4B rewrites the most important risks in plain English. If a rewrite changes a number or drops a \"may\", the report shows the original." },
  ],
  uploadH: "The same thing as a diagram",
  uploadB: "The rounded boxes are the two models I fine-tuned. Everything else is ordinary code. A 591-page filing took 264 seconds on my laptop.",
  uploadLabel:
    "Diagram: a PDF is read and split into chapters. Facts and financials feed the red flags and the risk level. Risk factors go to the classifier, then the student rewrites them. Everything meets in the report, along with a chat index.",
  answerH: "When you ask a question",
  answerB: "The last step matters most. A language model can write a wrong number with confidence, so plain code compares each number with the page the answer cites.",
  answerLabel:
    "Diagram: a question that asks for advice is refused. Otherwise Vidura finds the best pages, the student writes an answer, and code compares every number with the cited page and marks it as matching, not checkable or not matching.",
  checkH: "One number, checked",
  checkB: "The answer says one thing and the page says another. Both are the same amount.",
  faqH: "Questions",
  next: "See how the models were trained",
} as const;

export const ABOUT = {
  hero: "I'm Akshat Tomar",
  sub: "I study computer science at Lovely Professional University. I'm looking for software engineering roles, and for machine learning and NLP work, as an intern or at entry level.",
  whyH: "Why I made this",
  why: [
    "An IPO filing in India runs to hundreds of pages, and the facts that matter to a small investor are scattered through it in legal English. Vidura began as my project for a deep learning course, CSE472, and grew into a full product.",
    "The name comes from the Mahabharata. Vidura was the minister who saw trouble early and said so.",
  ],
  skillsH: "What this project shows",
  skills: [
    { h: "Backend", b: "A FastAPI service with resumable background jobs, event streams, versioned caching and a typed API.", href: "https://github.com/AkshatTm/Vidura-IPO-X-Ray/tree/main/src/vidura", link: "Python package" },
    { h: "Machine learning", b: "Three fine-tuned transformers, from making the labels to running them on a 4 GB card.", href: "/build", link: "How I built it" },
    { h: "Evaluation", b: "Fixed test sets, several seeds where I could afford them, and the runs that lost.", href: "/lab", link: "The models" },
    { h: "Frontend", b: "This site: Next.js, TypeScript, Three.js and GSAP, with a still version for anyone who turns motion off.", href: "https://github.com/AkshatTm/Vidura-IPO-X-Ray/tree/main/frontend", link: "Web app code" },
    { h: "Directing AI agents", b: "I ran coding agents in parallel with written contracts, and with pull requests and CI between them and the main branch.", href: "/build#agents", link: "How that worked" },
  ],
  contactH: "Get in touch",
} as const;
