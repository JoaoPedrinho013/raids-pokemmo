const fs = require("node:fs");
const path = require("node:path");
const spanishTerms = require("./pokeapi-es.json");

const root = path.resolve(__dirname, "..");
const pages = ["index", "divisao", "terrakion", "virizion", "cobalion", "cresselia", "meloetta", "heatran"];
const languages = {
  pt: { label: "Idioma", options: ["Português", "Inglês", "Espanhol"], html: "pt-BR" },
  en: { label: "Language", options: ["Portuguese", "English", "Spanish"], html: "en" },
  es: { label: "Idioma", options: ["Portugués", "Inglés", "Español"], html: "es" }
};
const phrases = new Map(fs.readFileSync(path.join(__dirname, "phrases.tsv"), "utf8").trimEnd().split(/\r?\n/).map(line => {
  const [source, en, es] = line.split("\t");
  if (!source || !en || !es) throw new Error("Invalid translation row: " + line);
  return [source, { en, es }];
}));
const letterOrDigit = "[\\p{L}\\p{N}]";
const escapedTerms = Object.keys(spanishTerms).sort((a, b) => b.length - a.length)
  .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const terminology = new RegExp("(?<!" + letterOrDigit + ")(?:" + escapedTerms.join("|") + ")(?!" + letterOrDigit + ")", "gu");
const stats = { HP: "PS", Atk: "Atq.", Def: "Def.", SpA: "At. Esp.", SpD: "Def. Esp.", Spe: "Vel." };

function fileName(page, lang) {
  return page + (lang === "pt" ? "" : "." + lang) + ".html";
}

function translateText(value, lang) {
  const source = value.trim();
  if (!source) return value;
  let text = phrases.get(source)?.[lang] ?? source;
  const originalGuide = source.match(/^Abrir guia original de (.+)$/);
  const guideSections = source.match(/^Seções do guia de (.+)$/);
  if (originalGuide) text = (lang === "en" ? "Open the original guide for " : "Abrir la guía original de ") + originalGuide[1];
  if (guideSections) text = lang === "en" ? guideSections[1] + " guide sections" : "Secciones de la guía de " + guideSections[1];
  if (source.endsWith(" · Raids PokeMMO") && text === source) {
    text = source.replace("Raids PokeMMO", phrases.get("Raids PokeMMO")[lang]);
  }
  if (lang === "en") {
    text = text.replace(/\bou\b/g, "or").replace(/(\d),(\d)/g, "$1.$2");
  } else {
    text = text.replace(/\bou\b/g, "o")
      .replace(terminology, term => spanishTerms[term])
      .replace(/\bP([1-4])\b/g, "J$1")
      .replace(/\b(IV|EV)s\b/g, "$1")
      .replace(/\b(HP|Atk|Def|SpA|SpD|Spe)\b(?!\.)/g, token => stats[token]);
  }
  return value.replace(source, () => text);
}

function languagePicker(lang) {
  const { label, options } = languages[lang];
  const controls = Object.keys(languages).map((code, index) =>
    '<option value="' + code + '"' + (code === lang ? " selected" : "") + ">" + options[index] + "</option>"
  ).join("");
  return '<label class="language-control" for="site-language">' +
    '<span>' + label + '</span><select id="site-language">' + controls + "</select></label>";
}

function render(source, page, lang) {
  let html = source
    .replace(/<html lang="[^"]+">/, '<html lang="' + languages[lang].html + '">')
    .replace(/\n  <link rel="alternate"[^\n]+/g, "")
    .replace(/\n        <label class="language-control"[^\n]+/g, "");

  if (lang !== "pt") {
    html = html.split(/(<[^>]+>)/g).map(fragment => {
      if (!fragment.startsWith("<")) return translateText(fragment, lang);
      return fragment
        .replace(/\b(alt|aria-label|title)="([^"]+)"/g, (_, attr, value) => attr + '="' + translateText(value, lang) + '"')
        .replace(/href="([a-z]+)\.html(?=[#"\?])/g, (full, target) => pages.includes(target) ?
          'href="' + fileName(target, lang) : full);
    }).join("");
  }

  const alternates = Object.entries(languages).map(([code, config]) =>
    '  <link rel="alternate" hreflang="' + config.html + '" href="' + fileName(page, code) + '">'
  ).join("\n");
  return html
    .replace(/\n<\/head>/, "\n" + alternates + "\n</head>")
    .replace(/\n        <button class="theme-toggle"/, "\n        " + languagePicker(lang) + '\n        <button class="theme-toggle"');
}

for (const page of pages) {
  const source = fs.readFileSync(path.join(root, fileName(page, "pt")), "utf8").replace(/\r\n/g, "\n");
  for (const lang of Object.keys(languages)) {
    fs.writeFileSync(path.join(root, fileName(page, lang)), render(source, page, lang), "utf8");
  }
}
