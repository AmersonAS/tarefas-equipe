// Verificação básica (Bitu): README com pelo menos 3 títulos, .gitignore e nenhum segredo à vista. Roda com: node verificar-basico.mjs
import fs from "node:fs";
import path from "node:path";
const falhas = [];
const lerSe = f => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null);
const readme = lerSe("README.md");
if (!readme) falhas.push("Falta o README.md.");
else if ((readme.match(/^#{1,3} /gm) || []).length < 3) falhas.push("O README precisa de pelo menos 3 títulos (o que é, como rodar, o que aprendi).");
if (lerSe(".gitignore") === null) falhas.push("Falta o .gitignore.");
const SEGREDOS = [/AKIA[0-9A-Z]{16}/, /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, /ghp_[A-Za-z0-9]{36}/, /sk-[A-Za-z0-9]{32,}/, /(senha|password|secret|token)\s*[:=]\s*["'][^"']{8,}["']/i];
function arquivos(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.name === ".git" || e.name === "node_modules" ? [] : e.isDirectory() ? arquivos(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
for (const f of arquivos(".")) {
  if (/\.(png|jpe?g|gif|webp|ico|woff2?|zip|wasm)$/i.test(f) || f.endsWith("verificar-basico.mjs")) continue;
  const t = lerSe(f); if (t === null) continue;
  for (const re of SEGREDOS) if (re.test(t)) falhas.push("Parece haver um segredo em " + f + ". Apague do arquivo e do histórico, e troque a chave.");
}
if (falhas.length) { console.error("Verificação falhou:\n- " + falhas.join("\n- ")); process.exit(1); }
console.log("Verificação básica passou.");
