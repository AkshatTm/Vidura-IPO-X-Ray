# How Vidura was built

I wanted a laptop with a 4 GB graphics card to read an IPO filing about as carefully as a large
hosted model would. The approach was to borrow a large model once, on a large GPU, and train small
models on what it produced. This page records the data, the three fine-tuned models, what the training
cost and what did not work.

The web version of this page is `/build` in the app. Both use the diagrams and numbers below.

## Where the labels came from

Two labelling methods feed three models.

<!-- diagram: training -->
```mermaid
flowchart LR
  F[IPO filings from SEBI] --> R[Cover-page rules]
  F --> K[12,000 risk factors]
  R --> W[4,047 weak labels]
  K --> T[Teacher: Gemma 31B on a 96 GB GPU]
  T --> Q[Checks on numbers, hedges and wording]
  Q --> L[10,892 clean labels]
  W --> E([Extractor: DeBERTa-v3])
  L --> C([Risk classifier: DeBERTa-v3])
  L --> S([Student: Qwen3-4B])
  E --> P[Runs on a laptop]
  C --> P
  S --> P
```

**Extractor.** No person labelled this data. Rules read the fixed sentence on a prospectus cover
(issue size, promoters, registrar), and the same values are then searched for in the body. That gives
question, passage and answer triples for free. Gemma was not involved.

**Classifier and student.** Gemma-4-31B-it read 12,000 risk factors and returned a category, a
seriousness level and a plain-English rewrite for each. I picked it in a blind bake-off against
Qwen3-32B and Qwen3.8-27B, scored by a separate AI rater whose ratings I reviewed. Automatic checks then dropped every row with broken JSON, a changed number,
a lost "may" or "could", advice wording or a duplicate rewrite. 10,892 rows survived.

This is knowledge distillation in its plain form. The student trains on the teacher's finished text and
the classifier on its category labels; neither sees the teacher's word probabilities. The extractor is
different: learning from labels made by rules is weak supervision.

## The three models

| | Extractor | Risk classifier | Student |
| --- | --- | --- | --- |
| Base | `deepset/deberta-v3-base-squad2` | `microsoft/deberta-v3-base` | `Qwen/Qwen3-4B-Instruct-2507` |
| Job | Find a fact in a passage | Sort a risk into 10 categories, with a seriousness band | Rewrite a risk in plain English, answer in the chat |
| Labels | Cover-page rules | Gemma-4-31B-it | Gemma-4-31B-it |
| Method | Full fine-tune, 3 seeds | Full fine-tune, 3 seeds | LoRA r=16, 2 epochs, 1 seed |
| Trained on | Kaggle, 2 GPUs | Kaggle T4 | Colab G4 (RTX PRO 6000 Blackwell, 96 GB) |
| Runs as | Offline check on the showcase IPOs | ONNX on the CPU | 2.4 GB GGUF in Ollama |
| Card | [extractor](model_cards/extractor_qa.md) | [classifier](model_cards/risk_classifier.md) | [student](model_cards/risk_simplifier.md) |

The extractor is the one model that uploads do not use. Rules read a standard cover page better than it
does (0.86 against 0.74). With the cover hidden the rules fall to 0.23 and the extractor scores 0.85, so
it cross-checks the facts of the showcase IPOs.

## What the training cost

Colab bills GPU time in compute units. A G4 runtime, which is an NVIDIA RTX PRO 6000 Blackwell with
96 GB of memory, costs about 8.9 units an hour. I read the balance before and after each session.

<!-- generated:compute start -->

| Job | Compute units | Outcome |
| --- | --- | --- |
| GPU speed checks | 2.27 | setup |
| Teacher bake-off, 3 models | 4.03 | picked the teacher |
| Gemma labels 12,000 risks | 10.79 | in the product |
| Qwen3-4B student | 11.50 | in the product |
| Qwen3-8B student | 16.40 | measured, not shipped |
| DeBERTa-v3-large, 3 seeds | 7.70 | measured, not shipped |
| **Total** | **52.69** | balance 199.97 to 147.28 |

<!-- generated:compute end -->

The teacher row also covers the pre-fill of two gold sets, which ran in the same session. The extractor
and the base classifier trained on Kaggle's free GPUs, which have no compute units.

## The other models and methods

| Part | What it does | Status |
| --- | --- | --- |
| BM25 | Keyword search over the document for the chat | in the product |
| `BAAI/bge-reranker-v2-m3` | Puts the best of the top 20 passages first | in the product, used as released |
| `BAAI/bge-m3` | Embeds each risk and compares it with 440 past IPOs to mark the unusual ones | in the product, used as released |
| Keyword advice guard | Refuses requests for advice before any model runs | in the product |
| Docling | Reads tables without ruled lines | optional, offline build |
| MuRIL advice guard | Fine-tuned to spot requests for advice | dropped |
| BiLSTM-CRF | Tagger trained from scratch, baseline for the extractor | dropped |
| TF-IDF with logistic regression | Baseline for the classifier | dropped |
| Dense and hybrid search | Search by meaning, merged with BM25 | off in the laptop profile |
| faster-whisper | Hindi speech to text | removed when the product became English only |

Scores: [reranker and retrieval](model_cards/reranker.md), [advice guard](model_cards/guard_muril.md),
[BiLSTM-CRF](model_cards/bilstm_crf.md) and [evaluation](evaluation.md).

## What I measured and dropped

| Tried | Result | Decision |
| --- | --- | --- |
| Qwen3-8B student | 30 of 50 rewrites passed the checks; the 4B passed 49 | Kept the 4B |
| DeBERTa-v3-large classifier | dev macro-F1 0.894 against 0.892, worse on severe risks | Kept the base model |
| int8 ONNX classifier | agreed with the original on 5 % of rows at default settings, 82 % at best | Kept fp32 |
| Extractor v2, more data | better on rule labels, worse on hand-checked values (0.696 against 0.738) | Kept v1 |
| MuRIL advice guard | blocked 4 of 9 ordinary questions | Kept the keyword guard |

## What happens to an uploaded PDF

<!-- diagram: upload -->
```mermaid
flowchart LR
  U[PDF upload] --> P[Read words and positions]
  P --> S[Find the chapters]
  S --> F[Facts and financials]
  S --> K[Split the risk factors]
  S --> I[Chat index]
  F --> X[Red flags and risk level]
  K --> C([Classifier])
  C --> N([Student rewrites])
  X --> R[Report]
  N --> R
  I --> R
```

The job runner saves each stage's output, so a job that fails halfway continues from there. Progress reaches
the browser as server-sent events, and a dropped connection resumes from the last event it saw.
Details: [pipeline](architecture/pipeline.md) and [jobs](architecture/jobs.md).

## How an answer is checked

<!-- diagram: answer -->
```mermaid
flowchart LR
  Q[Question] --> G{Asks for advice?}
  G -->|yes| D[Refuse and say why]
  G -->|no| H[BM25 search, then a reranker]
  H --> A([Student writes an answer])
  A --> V[Compare every number with the cited page]
  V --> M[Matches, could not check, or does not match]
```

The number check uses no model. It converts lakh, crore and million to one scale and compares values.

## Working with AI agents

Vidura was built with AI coding agents, in about five weeks from 30 September to 3 November 2026.
Claude Code did most of the work. Late in the project a second agent, Gemini, worked in parallel on its
own branch.

<!-- diagram: agents -->
```mermaid
flowchart LR
  A[Akshat: goals, specs, decisions] --> B[Written contract]
  B --> C[Claude Code: product branch]
  B --> G[Gemini: labels and training branch]
  C <-->|notes in the repo| G
  C --> T[Tests and CI]
  G --> T
  T --> M[Main branch]
```

The agents had no shared chat, so a written contract fixed which folders each one owned and the exact
format of every file handed over. I set the goals, chose between options, ran the Colab jobs and checked
the gold sets. The decisions are in the [decision log](adr/index.md).

That parallel phase trained no new model. Its model plans were cut and the product kept the models on
this page ([project history](history.md)).

## What I can and cannot claim

- The student's rewrites kept the meaning in 92 % of 50 blind-rated risks. Its teacher scored 98 % and
  the untuned base model 84 %. I rated the student myself, on one seed.
- I have not measured Vidura against hosted frontier models, so I can't say how close it gets to them.
- On [Vidura Bench](evaluation/bench.md), rules beat the student at reading facts and red flags. The
  product uses rules for both.
- The test sets are small, and AI drafted some labels before I checked them.
