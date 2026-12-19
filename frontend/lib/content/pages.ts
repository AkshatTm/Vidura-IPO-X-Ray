// How it works (questions), About (limits, data, licences), 404 and 500 copy. The rest of those pages is in build.ts.

type Entry = string;

export const PAGES = {
  // 9 how it works
  "how.faq1.q": "Does it send my questions anywhere?",
  "how.faq1.a": "No. When you run Vidura yourself, everything stays on your computer. The public demo only shows reports made in advance.",
  "how.faq2.q": "Can it still be wrong?",
  "how.faq2.a": "Yes. The marks tell you which numbers were checked. Always look at the page for anything important.",
  "how.faq3.q": "Why doesn't it give advice?",
  "how.faq3.a": "Investment advice in India needs SEBI registration. Vidura only explains the documents.",

  // 10 about
  "about.data.h": "What data it uses",
  "about.data.b": "Public offer documents filed with SEBI, and a public research dataset of older IPO documents (Ghosh et al., CC BY-NC-SA 4.0) used for training.",
  "about.limits.h": "Known limits",
  "about.limits.1": "Covers a short list of IPOs, not every IPO.",
  "about.limits.2": "Scanned PDFs can't be read.",

  "about.limits.4": "The test sets are small, so scores can move a few points.",
  "about.limits.5": "Some evaluation data was drafted with AI help and checked by the author.",
  // B05 §8 additions [copy: Akshat to approve];
  "about.limits.6": "The risk level compares disclosures with past IPOs. It is not a prediction or a recommendation.",
  "about.limits.7": "Plain-English rewrites can miss nuance; the original is always one click away.",
  "about.limits.8": "'Unusual' means rare among IPOs from 2018 to 2023, so very recent kinds of risk can look more unusual than they are.",
  "about.limits.9": "It has not been compared with hosted frontier models.",
  "about.advice.h": "Not investment advice",
  "about.licence.h": "Licences",
  "about.licence.b": "Code: GNU AGPL 3.0. You may use and change it for free. If you share a copy, or run a changed version as a service, keep the credit and publish your source under the same licence. Training data and the trained model: CC BY-NC-SA 4.0 (non-commercial).",

  // 11 404 and 500
  "nf.title": "Page 404 is missing",
  "nf.body": "This filing goes from 403 straight to 405. The link may be old, or the address has a typo in it.",
  "nf.scene": "A row of document pages numbered 400 to 408. The place for page 404 is empty.",
  "nf.cta": "Browse IPOs",
  "err500.title": "Something broke on our side.",
  "err500.body": "Reloading usually fixes it. If not, the demo pages still work.",
  "err500.cta": "Reload",
} satisfies Record<string, Entry>;
