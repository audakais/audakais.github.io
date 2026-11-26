// Per-cohort findings, all figures from the M.Sc. thesis.
// tree: recall of the pan-cancer decision tree in this demo (OOF, 4,318 tumours).
// rf:   per-class F1 of the pan-cancer Random Forest (OOF, 6,585 tumours).
// bin:  Random Forest tumour vs. normal, 5-fold GroupKFold (F1 macro, ROC-AUC).
// cidx: DeepHit survival ranking (C-index); null = not run.
window.COHORTS = {
  BRCA: {
    name: "Breast invasive carcinoma",
    tree: [778, 923], rf: 0.973, bin: [0.986, 0.999], cidx: 0.717,
    see: "The tree recognises 778 of 923 breast tumours (84%). Its errors leak mostly towards the two lung cancers (46 to LUSC, 32 to LUAD) and thyroid (25). The Random Forest, using the full gene space, recognises 98.3%.",
    why: "BRCA is the largest cohort, and a single tree limited to the 201 genes shared by all cohorts has to describe the largest group of samples with a handful of splits. The forest averages 250 trees over many more genes and does not depend on any one split.",
    means: "Breast tumours have a strong, specific signature: tumour vs. normal reaches F1 0.986 and AUC 0.999. The top biomarkers, MMP11 and COL10A1, are matrix-remodelling genes already reported for breast cancer, and the top pathway is PPAR signalling (adj. p ≈ 2.5·10⁻⁹), consistent with rewired lipid metabolism in fat-rich breast tissue. On healthy GTEx breast tissue only 3 of 335 donors were flagged (0.9%).",
    limits: "MMP11 separates tumour from normal but does not split patients by survival (log-rank p = 0.16). Survival ranking is the best of the study (C-index 0.717), yet converting it into risk classes failed, as in every cohort.",
  },
  KIRC: {
    name: "Kidney renal clear cell carcinoma",
    tree: [473, 533], rf: 0.988, bin: [0.988, 0.989], cidx: 0.716,
    see: "The tree recognises 473 of 533 kidney tumours (89%), but its 60 errors scatter across all seven other types (13 to breast, 13 to thyroid, 10 to stomach) rather than clustering on one neighbour.",
    why: "Scattered errors point to the limits of a single tree on 201 shared genes, not to real similarity: in the biomarker overlap analysis KIRC is one of the two most tissue-specific cohorts, and the Random Forest recognises 97.9% of it.",
    means: "This is the cleanest cohort for tumour vs. normal (F1 0.988, train–validation gap 0.004). It also has the highest overlap with known cancer genes: SFRP1, CA9 and EGLN3 are renal-carcinoma markers already reported in the literature.",
    limits: "Pathway enrichment is weak (best KEGG term adj. p ≈ 0.06), and the top biomarker MUC15 does not predict survival (p = 0.77). KIRC was left out of the healthy-donor validation: GTEx has only 70 kidney cortex samples, below the 100-sample threshold.",
  },
  LUAD: {
    name: "Lung adenocarcinoma",
    tree: [424, 528], rf: 0.933, bin: [0.982, 1.0], cidx: 0.641,
    see: "The tree recognises 424 of 528 lung adenocarcinomas (80%); 47 errors go to LUSC, the other lung cancer. Even the Random Forest confuses the two (F1 0.933): LUAD and LUSC are the hardest pair in the whole study.",
    why: "Both are non-small-cell lung cancers arising in the same organ, and they share the largest number of top biomarkers of any pair of cohorts.",
    means: "Against normal lung, LUAD is the easiest task of all: ROC-AUC 1.000. That score was suspicious enough to test: with labels shuffled 100 times the pipeline averaged AUC 0.496, so the signal is real (p < 0.01). AGER, the top biomarker, is the only one in the study that also splits survival: patients with high AGER live significantly longer (p = 0.0053).",
    limits: "This is where the original approach failed: trained on tissue adjacent to the tumour, the model flagged 97.9% of healthy GTEx lungs as cancer, because that tissue is already altered (field cancerization). Retrained on healthy donors: 0 of 433 flagged. Survival ranking is moderate (C-index 0.641).",
  },
  LUSC: {
    name: "Lung squamous cell carcinoma",
    tree: [405, 498], rf: 0.917, bin: [0.979, 1.0], cidx: 0.539,
    see: "The tree recognises 405 of 498 squamous lung tumours (81%); 48 errors go to LUAD and 30 to breast. The Random Forest shows the same weak spot: LUSC is its lowest class (F1 0.917), with 65 tumours called LUAD.",
    why: "LUAD and LUSC share origin and many biomarkers. In the forest the confusion is asymmetric (65 LUSC→LUAD vs. 37 LUAD→LUSC), which the thesis attributes to squamous markers being the more distinctive of the two.",
    means: "Tumour vs. normal is near perfect (AUC 0.9998). The top KEGG terms are cardiomyopathy pathways: not a cardiac signal, but an annotation artefact, because those gene sets contain cytoskeletal and adhesion genes that squamous cells over-express. Cell-cycle G1/S terms match the high proliferation of squamous carcinoma.",
    limits: "Survival prediction barely beats chance here (C-index 0.539), and the top biomarker INMT does not split survival (p = 0.51). Only one top biomarker (FAM107A) overlaps known cancer-gene lists.",
  },
  OV: {
    name: "Ovarian serous cystadenocarcinoma",
    tree: [377, 421], rf: 0.984, bin: null, cidx: null,
    see: "The tree recognises 377 of 421 ovarian tumours (90%); its errors spread thinly (12 to thyroid, 10 to stomach). The Random Forest recognises 98.6%.",
    why: "Few ovarian tumours fall into the leaves of other types, and the few errors have no single neighbour: no other cohort in the study resembles OV closely.",
    means: "OV enters the study only as an eighth tumour type in the pan-cancer classifier, where both models separate it well.",
    limits: "TCGA has no adjacent normal ovarian tissue and GTEx v8 has no ovary samples, so there is no tumour-vs-healthy model, biomarker list or survival analysis for OV.",
  },
  PRAD: {
    name: "Prostate adenocarcinoma",
    tree: [480, 500], rf: 0.995, bin: [0.895, 0.971], cidx: null,
    see: "Prostate is the tree's best class: 480 of 500 tumours (96%). The Random Forest gets 99.5%. Telling prostate cancer apart from other cancers is easy.",
    why: "Prostate tumours have the most distinctive profile among the eight types: a few splits are enough to isolate them.",
    means: "Telling prostate cancer from normal prostate is the hardest task of the study (F1 0.895, the lowest). With 51 normal vs. 500 tumour samples, about 10 normals land in each test fold: 10 of 51 normals were misclassified. Learning curves were still rising, so the cause is data scarcity, not a broken model.",
    limits: "Small tree leaves memorised the few normal samples; raising the minimum leaf size from 50 to 100 lifted the tree's F1 from 0.757 to 0.791. No pathway reaches strong significance, AMACR does not split survival (p = 0.65), and with fewer than 50 deaths survival modelling was skipped. Against adjacent tissue 96.2% of healthy prostates were flagged; against GTEx healthy donors, none.",
  },
  STAD: {
    name: "Stomach adenocarcinoma",
    tree: [354, 412], rf: 0.989, bin: [0.977, 0.998], cidx: 0.612,
    see: "The tree recognises 354 of 412 stomach tumours (86%), with errors spread over lung adenocarcinoma (15), ovary (12) and prostate (11). The Random Forest recognises 98.6%.",
    why: "Stomach is the smallest cohort in the tree (412 tumours) and its errors are spread rather than concentrated, which again points to the single tree's limited capacity, not to a confusable neighbour.",
    means: "The strongest pathway signal of the study: extracellular-structure organisation (GO adj. p = 1.1·10⁻⁶), consistent with matrix remodelling in gastric cancer. Trained on tissue adjacent to the tumour, the model flagged 63.1% of healthy GTEx stomachs as cancer; retrained on healthy donors, almost none (≤ 0.4%).",
    limits: "Only 36 normal samples: STAD has the second-weakest tumour-vs-normal tree (F1 0.818) and the noisiest learning curves. The top biomarker CST1 does not split survival (p = 0.96); C-index is 0.612. None of its top biomarkers is in the curated cancer-driver lists.",
  },
  THCA: {
    name: "Thyroid carcinoma",
    tree: [466, 503], rf: 0.993, bin: [0.956, 0.996], cidx: null,
    see: "The tree recognises 466 of 503 thyroid tumours (93%); the Random Forest recognises 99.2%. Thyroid is one of the easiest types to tell apart from other cancers.",
    why: "Thyroid follicular cells have a distinctive expression profile, and THCA shares very few top biomarkers with any other cohort.",
    means: "Tumour vs. normal is harder than it looks (F1 0.956) but the errors are balanced: 4 false positives and 5 false negatives, a well-placed decision boundary. DPT, the top biomarker, is also the root split of the tree trained against healthy donors.",
    limits: "A train–validation gap that does not close with more data, and the most false alarms on healthy donors (6 of 500, 1.2%). DPT shows only a trend on survival (p = 0.09), expected given the good prognosis of thyroid cancer; with fewer than 50 deaths survival modelling was skipped.",
  },
};
