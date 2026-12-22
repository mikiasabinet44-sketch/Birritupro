import { createRouter, HttpError } from "../lib/httpRouter.js";
import { setSetting } from "../db/index.js";
import { getAdapter } from "../lib/einvoice.js";
import { branchOf } from "../lib/branch.js";
import { listTaxDocs, taxDocSummary, possibleDoubleEntries, runTaxDocs, autoRegisterOn, lastRun } from "../lib/taxdocs.js";

export const taxDocsRouter = createRouter();

/** Every sale and invoice with its tax-registration status, plus counts, the connection mode and possible double entries. */
taxDocsRouter.get("/", (req, res) => {
  const branch = branchOf(req);
  const docs = listTaxDocs(branch);
  const only = req.query.get("only");
  res.json({
    mode: getAdapter().mode,
    auto: autoRegisterOn(),
    lastRun: lastRun(),
    summary: taxDocSummary(docs),
    possibleDoubleEntries: possibleDoubleEntries(branch),
    documents: only === "attention" ? docs.filter((d) => d.status !== "registered") : docs,
  });
});

/** Register everything that is waiting, now. */
taxDocsRouter.post("/run", async (_req, res) => {
  try { res.json(await runTaxDocs()); }
  catch (e: any) { throw new HttpError(409, e?.message ?? "could not run"); }
});

taxDocsRouter.post("/auto", (req, res) => {
  const on = req.body?.enabled === true;
  setSetting("auto_register", on ? "1" : "0");
  res.json({ auto: on });
});
