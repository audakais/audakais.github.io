// Site content. To add a project, copy a { ... } block into PROJECTS.
// Optional project fields: label, page (case-study page), visual ("matrix"), stats, demo, paper, description.

window.SITE = {
  name: "Auda Kais",
  headline: "Turning complex data into products people can use.",
  emphasis: "products",
  role: "Computer Science, M.Sc. · Machine learning · Data",
  city: "Rome, Italy",
  links: {
    linkedin: "https://www.linkedin.com/in/auda-kais",
    github: "https://github.com/audakais",
  },
};

window.PROJECTS = [
  {
    title: "Identification of Biomarkers from Gene Expression Data",
    label: "M.Sc. Thesis",
    year: 2026,
    stack: ["Python", "scikit-learn", "PyTorch", "PostgreSQL"],
    page: "thesis.html",
    visual: "matrix",
    stats: [
      ["0.968", "pan-cancer accuracy"],
      ["6,585", "tumour samples"],
      ["8", "cancer types"],
    ],
    github: "https://github.com/audakais/thesis",
    paper: "https://github.com/audakais/thesis/blob/main/Identification%20of%20Biomarkers%20from%20Gene%20Expression%20Data.pdf",
    demo: "demo.html",
    description: "",
  },
];

// Home visual: pan-cancer out-of-fold confusion matrix from the thesis (Fig. 4.30).
// Rows = true tumour type, columns = predicted.
window.MATRIX = {
  idle: "Random Forest · hover a cell",
  labels: ["BRCA", "KIRC", "LUAD", "LUSC", "OV", "PRAD", "STAD", "THCA"],
  rows: [
    [1236, 0, 2, 15, 5, 0, 0, 0],
    [5, 522, 3, 0, 0, 1, 1, 1],
    [9, 2, 909, 37, 0, 0, 4, 0],
    [22, 0, 65, 838, 2, 0, 0, 4],
    [3, 0, 2, 0, 544, 0, 1, 2],
    [5, 0, 0, 1, 0, 677, 0, 0],
    [0, 0, 2, 4, 3, 0, 655, 0],
    [2, 0, 4, 2, 0, 0, 0, 995],
  ],
};

// Home visual: a real held-out sample (demo-data.js) walking the thesis decision tree.
// First 8 of its 12 splits: [gene, log2(TPM+1) value, threshold].
window.WALK = {
  id: "TCGA-BH-A0W7",
  splits: 12,
  leaf: "BRCA",
  correct: true,
  path: [
    ["DES", 1.22, 7.16], ["ECRG4", 1.89, 5.87], ["CDH3", 4.11, 1.55], ["MTND1P23", 2.36, 4.41],
    ["KRT17", 5.74, 9.0], ["SLC34A2", 1.71, 7.13], ["CRABP2", 9.87, 7.06], ["COMP", 10.98, 4.31],
  ],
};
