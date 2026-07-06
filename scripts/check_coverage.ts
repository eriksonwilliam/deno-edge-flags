/**
 * Le um relatorio LCOV e falha se a cobertura de linhas ou branches for < 100%.
 * Uso: deno run --allow-read scripts/check_coverage.ts cov.lcov
 */
const path = Deno.args[0] ?? "cov.lcov";
const lcov = await Deno.readTextFile(path);

let linesFound = 0;
let linesHit = 0;
let branchesFound = 0;
let branchesHit = 0;

for (const line of lcov.split("\n")) {
  if (line.startsWith("LF:")) linesFound += Number(line.slice(3));
  else if (line.startsWith("LH:")) linesHit += Number(line.slice(3));
  else if (line.startsWith("BRF:")) branchesFound += Number(line.slice(4));
  else if (line.startsWith("BRH:")) branchesHit += Number(line.slice(4));
}

const linePct = linesFound === 0 ? 100 : (linesHit / linesFound) * 100;
const branchPct = branchesFound === 0 ? 100 : (branchesHit / branchesFound) * 100;

console.log(
  `Linhas: ${linePct.toFixed(1)}% (${linesHit}/${linesFound}) | ` +
    `Branches: ${branchPct.toFixed(1)}% (${branchesHit}/${branchesFound})`,
);

if (linesHit !== linesFound || branchesHit !== branchesFound) {
  console.error("Cobertura abaixo de 100%.");
  Deno.exit(1);
}
console.log("Cobertura de 100% atingida.");
