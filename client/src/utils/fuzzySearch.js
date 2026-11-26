const SAREE_SYNONYM_MAP = {
  saree: ["sari", "saree", "sarees", "saari", "sadi", "saadi", "sadiya", "shari", "sariyan"],
  banarasi: ["banarasi", "bnarasi", "banarsi", "bnarsi", "banaras", "benaras", "benarasi", "varanasi", "varansi", "banrasi"],
  kanjivaram: ["kanjivaram", "kanjeevaram", "kanjevaram", "kanchipuram", "kanchivaram", "kanchi", "kanjeevaram"],
  tussar: ["tussar", "tusar", "tassar", "tussor", "tasar", "tusser", "kosa", "kosha"],
  kosa: ["kosa", "kosha", "kossa", "tussar", "champa"],
  chanderi: ["chanderi", "chandri", "chandari", "chnderi", "chandeeri"],
  paithani: ["paithani", "paitani", "paithni", "paitni"],
  patola: ["patola", "patla", "patoal", "patan"],
  organza: ["organza", "organsa", "orgenza", "organja"],
  georgette: ["georgette", "jorjet", "georget", "jorjette", "jorjat"],
  chiffon: ["chiffon", "shiffon", "chifon", "shifon"],
  silk: ["silk", "silks", "silck", "slik", "resham", "katan", "mulberry"],
  katan: ["katan", "katn", "kattan"],
  mulberry: ["mulberry", "mulbery", "malbari"],
  zari: ["zari", "jari", "jaree", "zaree", "gold"],
  bridal: ["bridal", "bridl", "bride", "dulhan", "shadi", "shaadi", "wedding", "weding", "weeding"],
  wedding: ["wedding", "weding", "weeding", "bridal", "marige", "marrage", "shadi", "shaadi"],
  festive: ["festive", "festival", "puja", "pooja", "diwali", "tyohar"],
  party: ["party", "reception", "sangeet", "cocktil", "cocktail"],
  cotton: ["cotton", "coton", "cottn", "tant", "handloom"],
  red: ["red", "lal", "laal", "crimson", "maroon", "maron", "meroon", "sindoor", "sindoori"],
  maroon: ["maroon", "maron", "meroon", "burgundy", "wine", "crimson"],
  gold: ["gold", "golden", "sona", "zari", "antique"],
  blue: ["blue", "neela", "nila", "navy", "royal", "cobalt", "midnight", "peacock"],
  green: ["green", "gren", "hara", "emerald", "emrald", "mehendi", "olive", "bottle"],
  pink: ["pink", "gulabi", "rose", "rani", "magenta", "blush", "pastel"],
  yellow: ["yellow", "yelo", "peela", "pila", "haldi", "mustard", "turmeric"],
  black: ["black", "kala", "kaala", "charcoal"],
  white: ["white", "safed", "ivory", "cream", "offwhite"],
  purple: ["purple", "purpl", "violet", "lavender", "jamuni", "plum"],
  handloom: ["handloom", "handlom", "handwoven", "artisan", "karigar", "weaver"]
};
const DISPLAY_CORRECTIONS = {
  bnarasi: "Banarasi",
  banarsi: "Banarasi",
  bnarsi: "Banarasi",
  benarasi: "Banarasi",
  varansi: "Banarasi",
  banrasi: "Banarasi",
  kanjeevaram: "Kanjivaram",
  kanjevaram: "Kanjivaram",
  kanchipuram: "Kanjivaram",
  kanchivaram: "Kanjivaram",
  tusar: "Tussar",
  tassar: "Tussar",
  tussor: "Tussar",
  tasar: "Tussar",
  kosha: "Kosa",
  kossa: "Kosa",
  chandri: "Chanderi",
  chandari: "Chanderi",
  chnderi: "Chanderi",
  paitani: "Paithani",
  paithni: "Paithani",
  patla: "Patola",
  patoal: "Patola",
  organsa: "Organza",
  orgenza: "Organza",
  organja: "Organza",
  jorjet: "Georgette",
  georget: "Georgette",
  jorjette: "Georgette",
  shiffon: "Chiffon",
  chifon: "Chiffon",
  shifon: "Chiffon",
  sari: "Saree",
  saari: "Saree",
  sadi: "Saree",
  saadi: "Saree",
  shari: "Saree",
  bridl: "Bridal",
  weding: "Wedding",
  weeding: "Wedding",
  shadi: "Wedding",
  shaadi: "Wedding",
  maron: "Maroon",
  meroon: "Maroon",
  emrald: "Emerald",
  silck: "Silk",
  slik: "Silk",
  jari: "Zari",
  handlom: "Handloom"
};
const KNOWN_VOCAB = Array.from(
  /* @__PURE__ */ new Set([
    ...Object.keys(SAREE_SYNONYM_MAP),
    ...Object.values(SAREE_SYNONYM_MAP).flat(),
    "banarasi",
    "kanjivaram",
    "tussar",
    "kosa",
    "chanderi",
    "paithani",
    "patola",
    "organza",
    "georgette",
    "chiffon",
    "mulberry",
    "katan",
    "kadwa",
    "meenakari",
    "temple",
    "brocade",
    "saree",
    "bridal",
    "wedding",
    "festive",
    "crimson",
    "maroon",
    "emerald",
    "midnight",
    "gold",
    "silver",
    "champa",
    "varanasi"
  ])
);
function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
export function damerauLevenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        // deletion
        dp[i][j - 1] + 1,
        // insertion
        dp[i - 1][j - 1] + cost
        // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}
function getAllowedDistance(len) {
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  return 2;
}
function expandTokenWithAliases(token) {
  const results = /* @__PURE__ */ new Set([token]);
  let corrected = DISPLAY_CORRECTIONS[token];
  for (const [canonical, variants] of Object.entries(SAREE_SYNONYM_MAP)) {
    if (canonical === token || variants.includes(token)) {
      results.add(canonical);
      variants.forEach((v) => results.add(v));
      if (!corrected && canonical !== token) {
        corrected = canonical.charAt(0).toUpperCase() + canonical.slice(1);
      }
    } else if (token.length >= 4) {
      const dist = damerauLevenshtein(token, canonical);
      const maxD = getAllowedDistance(Math.max(token.length, canonical.length));
      if (dist > 0 && dist <= maxD) {
        results.add(canonical);
        if (!corrected) {
          corrected = canonical.charAt(0).toUpperCase() + canonical.slice(1);
        }
      }
    }
  }
  return { expanded: Array.from(results), corrected };
}
function extractProductSearchFields(product) {
  const specText = product.specifications ? Object.values(product.specifications).join(" ") : "";
  const primaryStr = normalizeText(
    `${product.name} ${product.fabric || ""} ${product.category || ""} ${product.color || ""}`
  );
  const secondaryStr = normalizeText(
    `${product.occasion || ""} ${product.weavingTechnique || ""} ${product.artisan || ""} ${product.sku || ""} ${product.description || ""} ${specText}`
  );
  return {
    primaryTokens: primaryStr ? primaryStr.split(" ") : [],
    secondaryTokens: secondaryStr ? secondaryStr.split(" ") : [],
    fullBlob: `${primaryStr} ${secondaryStr}`.trim()
  };
}
function scoreTokenAgainstProduct(token, expandedTokens, fields) {
  if (fields.primaryTokens.includes(token)) {
    return { score: 100, matchType: "exact", matchedWord: token };
  }
  if (fields.fullBlob.includes(token)) {
    const isPrimary = fields.primaryTokens.some((w) => w.includes(token));
    return { score: isPrimary ? 88 : 72, matchType: "prefix", matchedWord: token };
  }
  for (const alias of expandedTokens) {
    if (alias === token) continue;
    if (fields.primaryTokens.includes(alias)) {
      return { score: 85, matchType: "synonym", matchedWord: alias };
    }
    if (fields.fullBlob.includes(alias)) {
      return { score: 70, matchType: "synonym", matchedWord: alias };
    }
  }
  let bestFuzzyScore = 0;
  let bestMatchedWord;
  const maxDist = getAllowedDistance(token.length);
  if (maxDist > 0) {
    for (const word of fields.primaryTokens) {
      if (Math.abs(word.length - token.length) > maxDist + 1) continue;
      const d = damerauLevenshtein(token, word);
      if (d <= maxDist) {
        const s = 68 - d * 14;
        if (s > bestFuzzyScore) {
          bestFuzzyScore = s;
          bestMatchedWord = word;
        }
      } else if (word.startsWith(token.slice(0, 3)) && token.length >= 4) {
        const dPrefix = damerauLevenshtein(token, word.slice(0, token.length));
        if (dPrefix <= 1 && 52 > bestFuzzyScore) {
          bestFuzzyScore = 52;
          bestMatchedWord = word;
        }
      }
    }
    for (const word of fields.secondaryTokens) {
      if (Math.abs(word.length - token.length) > maxDist + 1) continue;
      const d = damerauLevenshtein(token, word);
      if (d <= maxDist) {
        const s = 54 - d * 12;
        if (s > bestFuzzyScore) {
          bestFuzzyScore = s;
          bestMatchedWord = word;
        }
      }
    }
  }
  if (bestFuzzyScore > 0) {
    return { score: bestFuzzyScore, matchType: "fuzzy", matchedWord: bestMatchedWord };
  }
  return { score: 0, matchType: "fuzzy" };
}
export function fuzzySearchProducts(products, rawQuery, filterScope = "all") {
  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    return {
      results: products.map((p) => ({ product: p, score: 1, matchType: "exact" })),
      correctedTerms: [],
      hasTypoCorrection: false
    };
  }
  const rawTokens = normalizedQuery.split(" ").filter((t) => t.length > 0);
  const stopWords = /* @__PURE__ */ new Set(["ka", "ki", "ke", "in", "for", "with", "the", "and", "or", "me", "chahiye"]);
  const tokens = rawTokens.length > 1 ? rawTokens.filter((t) => !stopWords.has(t)) : rawTokens;
  const effectiveTokens = tokens.length > 0 ? tokens : rawTokens;
  const correctedSet = /* @__PURE__ */ new Set();
  const tokenInfos = effectiveTokens.map((t) => {
    const info = expandTokenWithAliases(t);
    if (info.corrected) {
      correctedSet.add(info.corrected);
    }
    return { original: t, ...info };
  });
  const matched = [];
  let sawExactSubstring = false;
  let sawFuzzyOrSynonymOnly = false;
  for (const product of products) {
    const fields = extractProductSearchFields(product);
    let scopedFields = fields;
    if (filterScope === "fabric") {
      const fTokens = normalizeText(product.fabric).split(" ").filter(Boolean);
      scopedFields = { primaryTokens: fTokens, secondaryTokens: [], fullBlob: fTokens.join(" ") };
    } else if (filterScope === "occasion") {
      const oTokens = normalizeText(`${product.occasion} ${product.category}`).split(" ").filter(Boolean);
      scopedFields = { primaryTokens: oTokens, secondaryTokens: [], fullBlob: oTokens.join(" ") };
    } else if (filterScope === "color") {
      const cTokens = normalizeText(product.color).split(" ").filter(Boolean);
      scopedFields = { primaryTokens: cTokens, secondaryTokens: [], fullBlob: cTokens.join(" ") };
    }
    let totalScore = 0;
    let matchedCount = 0;
    let productMatchType = "fuzzy";
    let bestTokenWord;
    for (const tk of tokenInfos) {
      const res = scoreTokenAgainstProduct(tk.original, tk.expanded, scopedFields);
      if (res.score > 0) {
        matchedCount += 1;
        totalScore += res.score;
        if (res.matchType === "exact") {
          productMatchType = "exact";
          sawExactSubstring = true;
        } else if (res.matchType === "prefix" && productMatchType !== "exact") {
          productMatchType = "prefix";
          sawExactSubstring = true;
        } else if (res.matchType === "synonym" && productMatchType === "fuzzy") {
          productMatchType = "synonym";
        }
        if (res.matchedWord && tk.original !== res.matchedWord && KNOWN_VOCAB.includes(res.matchedWord)) {
          correctedSet.add(res.matchedWord.charAt(0).toUpperCase() + res.matchedWord.slice(1));
        }
        if (!bestTokenWord) bestTokenWord = res.matchedWord;
      }
    }
    const isSingleToken = effectiveTokens.length === 1;
    const minimumMatches = isSingleToken ? 1 : Math.max(1, Math.ceil(effectiveTokens.length * 0.5));
    if (matchedCount >= minimumMatches && totalScore > 0) {
      const allMatchedBonus = matchedCount === effectiveTokens.length ? 45 : 0;
      const phraseBoost = scopedFields.fullBlob.includes(normalizedQuery) ? 60 : 0;
      if (productMatchType === "fuzzy" || productMatchType === "synonym") {
        sawFuzzyOrSynonymOnly = true;
      }
      matched.push({
        product,
        score: totalScore + allMatchedBonus + phraseBoost,
        matchType: productMatchType,
        matchedToken: bestTokenWord
      });
    }
  }
  matched.sort((a, b) => b.score - a.score);
  const correctedTerms = Array.from(correctedSet);
  const hasTypoCorrection = matched.length > 0 && correctedTerms.length > 0 && (!sawExactSubstring || sawFuzzyOrSynonymOnly);
  return {
    results: matched,
    correctedTerms,
    hasTypoCorrection
  };
}
