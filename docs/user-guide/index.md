# Pages and tabs

The web app runs at <http://localhost:3000> on your machine, and as a read-only showcase at
[vidura-ipo-xray.vercel.app](https://vidura-ipo-xray.vercel.app). The screenshots are from the showcase, with the Jio Platforms
prospectus (596 pages) analysed on 3 Nov 2026.

!!! note "What the live demo leaves out"
    The showcase has no server behind it, so uploading, typed questions, **Re-analyse** and **Delete** work
    only on your own machine. The demo adds **View the original PDF**, which opens the offer document from
    Google Drive. Draft documents are labelled **Draft**.

| Page | Address | What it is for |
| --- | --- | --- |
| Home | `/` | What Vidura does, with a short animation of one fact being read off a made-up prospectus page |
| IPOs (library) | `/ipos` | The 10 showcase IPOs from 2025; on the live demo also 31 full reports |
| Analyse a document | `/upload` | Upload your own offer document |
| Report | `/reports/<doc_id>` | Overview, Financials, Red flags, Risks |
| Facts, pages and Ask | `/ipos/<id or doc_id>` | Facts with page citations, the PDF pages and the chat |
| My uploads | `/me/uploads` | Every document you analysed on this machine |
| How it works | `/how-it-works` | The pipeline in plain English |
| How I built it | `/build` | How the three models were trained and what it cost |
| Models | `/lab` | The three fine-tuned models and the evaluation numbers |
| About | `/about` | Who made it, data, limits, licences |

## Home

![Home page](../screenshots/final/v3-landing.webp)

**X-ray an IPO** goes to the upload page; **See a sample report** opens a showcase report. There is no
sign-in anywhere: on your own machine every upload belongs to one local user.

While the page loads, the site measures how fast your device draws 3D. Weak devices, and browsers set to
reduce motion, get still images instead of the 3D scenes; the content is the same.

## IPOs (library)

![IPO library](../screenshots/final/v3-library.webp)

Ten recent mainboard IPOs (Ather Energy, Groww, HDB Financial Services, Hexaware Technologies,
Lenskart, LG Electronics India, Meesho, PhysicsWallah, Tata Capital, Urban Company), each with its RHP
and final prospectus. The chart splits each issue into the fresh issue (money for the company) and the
offer for sale (money for selling shareholders). Bar length follows the square root of
the size so small IPOs stay visible. Pick one to open its facts, pages and chat. The live demo lists 31 more documents, which open as full reports.

## Upload

![Upload page](../screenshots/final/v3-upload.webp)

See [Your first upload](../getting-started/first-upload.md).

## Report

Every report has the company name, the document type badge (RHP, DRHP or Prospectus), the page count,
the analysis date, **Share** (copies the link), **Facts, pages and Ask**, and the **Re-analyse** and
**Delete** buttons.

### Overview

![Overview tab](../screenshots/final/v3-report-overview.webp)

- **Key facts**: document, length, latest-year revenue, profit after tax, net worth and borrowings,
  each with its page. When the offer amounts are printed, "The offer in one line" says how much goes to
  the company and how much to selling shareholders.
- **Promoter holding** before and after the offer ("Not known until the price is set" in an RHP).
- **Risk level card**: Low / Medium / High on a gauge, the points behind it ("5 of 22 possible risk
  points"), the disclaimer and **How the risk level works**. The checks that gave the points are on the Red
  flags and Risks tabs. See
  [Reading the results](reading-results.md#risk-level).
- **What the company says its strengths are**, in the company's words, marked as not checked.
- **The biggest risks** and **Red flags at a glance** (decided, not available, pending), each linking to
  its tab.

### Financials

![Financials tab](../screenshots/final/v3-report-financials.webp)

Three fiscal years plus the stub period as printed in the document, with a unit switch (₹ crore,
million, lakh or full rupees): revenue, profit after tax and margin chart; EPS, NAV per share, PAT
margin, debt to equity and return on net worth under **Key ratios**, each with the page and, for
computed ratios, the formula. When a document has no "Summary of the Offer Document" (Jio's has
none), the tab says so and the figures come from the financial chapters instead (C-ADR-27).

### Red flags

![Red flags tab](../screenshots/final/v3-report-redflags.webp)

- **Serious findings**: events such as a regulator order, a going-concern doubt or a qualified audit,
  with the page. Each says whom it is about. One about the company sets the risk level to High; one
  about a promoter, director or group company is shown "for information" and does not (C-ADR-26).
- **13 checks** (profit or loss, cash from the business, debt, who gets the IPO money, what insiders
  paid, founders' stake after the IPO, vague use of money, court cases, related-party dealings,
  customer concentration, price versus listed peers, auditor's remarks, pledged promoter shares). Filter
  by Concern, Watch, OK or Not available. Each card opens the numbers used, the sentence, the pages and
  "How this check works". Thresholds: [Red-flag checks](../reference/redflags.md).

### Risks

![Risks tab](../screenshots/final/v3-report-risks.webp)

Every risk factor of the document ("The company lists 64 risks"), sorted **Most important first**,
**Order in document** or **By category**, with a search box and **Show only unusual risks**. Charts show
risks by category and by seriousness. Each card has the category, the seriousness, an
"Unusual: in x% of past IPOs" or "Common" badge where it applies, the document's own wording and a
plain-English version. The first 15 risks are rewritten automatically; **Explain in plain English**
rewrites any other one, one at a time, on your own machine (12.3 s on average per risk in a CPU-only test of 60 risks, [model card](../model_cards/risk_simplifier.md#evaluation)). The number rewritten automatically is `simplify.auto_top_n` (15).

### Peers and past IPOs

The Compare tab was removed from the web app. The pipeline still reads the listed peers from the "Basis for
Offer Price" chapter; they feed the *price versus listed peers* check and stay available from the API
([API guide](../reference/api-guide.md), [Compare reference](../reference/compare.md)).

## Facts, pages and Ask

![Facts, document pages and Ask](../screenshots/final/v3-ask.webp)

The workspace has three panes: the **facts** (the X-Ray fact sheet, each value with ✅ / ⚠️ and its
page), the **document** (page images; clicking a fact or a page chip jumps to the page and highlights
the words), and **Ask** (the chat). Chat answers come from the document only, cite their pages, and
mark every number ✅ verified, ⚠️ unverifiable or ❌ contradicted. Questions asking for advice
("Should I apply?") or forecasts are declined before the model runs, and the key facts are shown
instead. The glossary drawer explains terms such as RHP, OFS and price band ([Glossary](../glossary.md)).

## My uploads

Every document analysed on this machine, with its status, so you can reopen, re-analyse or delete it.

## Models

The evaluation numbers behind the product, read from `eval_results/` through `/api/lab/*`: the
extractor ladder, field accuracy, the number verifier, weak labels, retrieval, the Phase 2 models and
Vidura Bench. The full list with sources is on [Results and experiments](../evaluation.md).
