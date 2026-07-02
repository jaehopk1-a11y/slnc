const fs = require("fs");
const path = require("path");

const csvPath = path.join(__dirname, "..", "data", "왕십리역점_주방장비일람_0409_AS대상.csv");
const outPath = path.join(__dirname, "..", "app", "src", "data", "equipment.json");

const raw = fs.readFileSync(csvPath, "utf8");
const lines = raw.split(/\r?\n/);

function splitCsvLine(line) {
  // simple CSV split handling quoted fields with commas
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

const zoneNames = { A: "SERVICE AREA", B: "COOKING AREA", C: "DISH WASHING AREA" };
const equipment = [];
let currentZone = "";

for (const line of lines) {
  if (!line.trim()) continue;
  const c = splitCsvLine(line);
  const code = (c[1] || "").trim();
  const desc = (c[2] || "").trim();

  if (["A", "B", "C"].includes(code)) {
    currentZone = code;
    continue;
  }
  if (!/^[A-C]\d+$/.test(code)) continue; // skip header/blank/total rows
  if (desc === "공란" || desc === "") continue; // skip empty slots

  const width = (c[3] || "").trim();
  const depth = (c[4] || "").trim();
  const height = (c[5] || "").trim();
  const qty = (c[6] || "").trim();
  const cw = (c[7] || "").trim();
  const hw = (c[9] || "").trim();
  const dr = (c[11] || "").trim();
  const gasInlet = (c[13] || "").trim();
  const gasKcal = (c[14] || "").trim();
  const elec1p = (c[16] || "").trim();
  const elec3p = (c[18] || "").trim();
  const exhaust = (c[20] || "").trim();
  const supply = (c[22] || "").trim();
  const model = (c[24] || "").trim();
  const remarks = (c[25] || "").trim();

  const dimension = [width, depth, height].filter((v) => v && v !== "실측").join("x") || "";

  const specParts = [];
  if (cw || hw || dr) {
    specParts.push(
      `급수 ${[cw && `냉수 ${cw}`, hw && `온수 ${hw}`, dr && `배수 ${dr}`].filter(Boolean).join("/")}`
    );
  }
  if (gasInlet || gasKcal) {
    specParts.push(`가스 ${[gasInlet && `${gasInlet}A`, gasKcal && `${gasKcal}kcal/hr`].filter(Boolean).join(" ")}`);
  }
  if (elec1p || elec3p) {
    specParts.push(`전기 ${[elec1p && `1P220V ${elec1p}kW`, elec3p && `3P380V ${elec3p}kW`].filter(Boolean).join(", ")}`);
  }
  if (exhaust || supply) {
    specParts.push(`급배기 ${[exhaust && `배기 ${exhaust}`, supply && `급기 ${supply}`].filter(Boolean).join("/")}`);
  }

  equipment.push({
    id: code,
    zone: currentZone,
    zoneName: zoneNames[currentZone] || currentZone,
    name: desc,
    dimension,
    qty: qty ? Number(qty) : null,
    spec: specParts.join(" · "),
    model,
    remarks,
  });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(equipment, null, 2), "utf8");
console.log(`Wrote ${equipment.length} equipment items to ${outPath}`);
