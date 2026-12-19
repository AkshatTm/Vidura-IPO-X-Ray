// Copy for the static showcase site (NEXT_PUBLIC_STATIC_SHOWCASE=1): why live features are off,
// and how the library names and dates each document. English only. Interpolation: {name}.

export const STATIC_COPY = {
  // popup shown when a live feature is tried
  "static.upload.title": "Uploading is switched off on this site",
  "static.upload.body":
    "Vidura reads a 600-page offer document with its own models, and that needs a server. This free public site has none, so every report here was prepared in advance on the author's laptop.",
  "static.chat.title": "Typed questions are switched off on this site",
  "static.chat.body":
    "Answering a new question needs Vidura's models running live. The listed questions already have real answers, with sources and number checks.",
  "static.action.title": "This needs a live server",
  "static.action.body":
    "Rewriting a risk on demand, re-running or deleting a report all need Vidura's models running live, which this free public site doesn't have.",
  "static.why": "Vidura is open source and runs fully on a laptop. Run it yourself to analyse any document.",
  "static.run": "Run it yourself on GitHub",
  "static.browse": "Browse the IPOs",
  "static.footer":
    "Showcase site: every report was prepared in advance by Vidura's own models on the author's laptop. Uploads and typed questions are switched off here.",
  "static.page.missing":
    "This page is not hosted on the showcase site. Only the pages that facts and answers cite are kept here; the full document is on the SEBI website.",
  "static.chat.pick": "Pick one of the questions below. Typed questions need a live server.",
  "static.chat.typed": "Typing your own question",

  // library: the kind and date of each document
  "lib.sub.static":
    "{n} IPO documents, each read by Vidura's own models. Open one for its red flags, risks and risk level.",
  "lib.doc.rhp": "Red Herring Prospectus",
  "lib.doc.prospectus": "Final prospectus",
  "lib.doc.drhp": "Draft prospectus (DRHP)",
  "lib.doc.udrhp": "Updated draft prospectus (UDRHP)",
  "lib.docDated": "{kind}, dated {date}",
  "lib.docUndated": "{kind}",
  "lib.draftBadge": "Draft",
  "lib.draftNote": "Filed before the IPO opened. Terms can change in the final prospectus.",
  "lib.analysedOn": "Analysed {date}",
  "lib.openReport": "Open report",

  // original offer document, shown from Google Drive
  "pdf.open": "View the original PDF",
  "pdf.open.draft": "View the original draft",
  "pdf.open.rhp": "View the original RHP",
  "pdf.open.prospectus": "View the original prospectus",
  "pdf.title.draft": "Original draft prospectus",
  "pdf.title.rhp": "Original Red Herring Prospectus",
  "pdf.title.prospectus": "Original final prospectus",
  "pdf.drive": "Open in Google Drive",
} as const;
