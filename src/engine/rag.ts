import type { RetrievalPassage, Rule, Skill } from '../types/domain.js';
import { sanitizeInputText } from './schemas.js';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

/**
 * Transparent keyword + weighted alias retrieval over the Rule Corpus.
 * Returns up to `maxPassages` (default 20) accepted passages plus rejected passages with reasons.
 */
export function retrieveRulesWithScores(
  query: string,
  rules: Rule[],
  skills: Skill[],
  maxPassages = 20
): { retrieved: RetrievalPassage[]; rejected: RetrievalPassage[] } {
  const cleanQuery = sanitizeInputText(query, 4000);
  const queryTokens = new Set(tokenize(cleanQuery));

  // Expand query terms using the 40-skill alias taxonomy
  const expandedTokens = new Set(queryTokens);
  for (const sk of skills) {
    const namesAndAliases = [sk.name, ...sk.aliases, sk.category].map((x) => x.toLowerCase());
    if (namesAndAliases.some((phrase) => cleanQuery.toLowerCase().includes(phrase))) {
      for (const tok of tokenize(`${sk.name} ${sk.category} ${sk.aliases.join(' ')}`)) {
        expandedTokens.add(tok);
      }
    }
  }

  const scored: RetrievalPassage[] = rules
    .filter((r) => r.status === 'Active')
    .map((rule) => {
      const titleTokens = new Set(tokenize(`${rule.code} ${rule.title} ${rule.category}`));
      const bodyTokens = new Set(tokenize(rule.text));

      let titleHits = 0;
      let bodyHits = 0;
      for (const t of expandedTokens) {
        if (titleTokens.has(t)) titleHits += 1;
        if (bodyTokens.has(t)) bodyHits += 1;
      }

      const customBoost = rule.isCustom ? 0.35 : 0;
      const denom = Math.max(4, Math.min(expandedTokens.size, 12));
      const rawScore = (titleHits * 1.6 + bodyHits * 0.9) / denom + customBoost;
      const score = Number(Math.min(0.99, Math.max(0.05, rawScore)).toFixed(2));
      const accepted = score >= 0.22 || Boolean(rule.isCustom);

      return {
        ruleId: rule.id,
        code: rule.code,
        title: rule.title,
        text: rule.text,
        score,
        accepted,
        reason: accepted
          ? rule.isCustom
            ? 'Session custom rule prioritized (score boosted)'
            : `Keyword/alias match score ${score} >= 0.22 threshold`
          : `Low relevance score ${score} < 0.22 cutoff`,
      };
    })
    .sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));

  const retrieved = scored.filter((p) => p.accepted).slice(0, Math.min(20, maxPassages));
  const rejected = scored.filter((p) => !p.accepted);

  return { retrieved, rejected };
}

export function normalizeSkillByAlias(
  rawSkillName: string,
  skills: Skill[]
): { skill: Skill | null; matchedVia: 'exact' | 'alias' | 'fuzzy' | 'unmatched' } {
  const needle = rawSkillName.trim().toLowerCase();
  if (!needle) return { skill: null, matchedVia: 'unmatched' };

  for (const sk of skills) {
    if (sk.id.toLowerCase() === needle || sk.name.toLowerCase() === needle) {
      return { skill: sk, matchedVia: 'exact' };
    }
  }
  for (const sk of skills) {
    if (sk.aliases.some((a) => a.toLowerCase() === needle)) {
      return { skill: sk, matchedVia: 'alias' };
    }
  }
  for (const sk of skills) {
    if (
      sk.name.toLowerCase().includes(needle) ||
      sk.aliases.some((a) => a.toLowerCase().includes(needle) || needle.includes(a.toLowerCase()))
    ) {
      return { skill: sk, matchedVia: 'fuzzy' };
    }
  }

  return { skill: null, matchedVia: 'unmatched' };
}

export interface ParsedIntakeRow {
  schoolId: string;
  staffName: string;
  skillInput: string;
  normalizedSkillId: string | null;
  normalizedSkillName: string;
  matchedVia: string;
  currentLevel: number | null;
  requiredLevel: number;
  weight: 1 | 2 | 3;
  periodsPerWeek: number;
}

export function parseIntakePayload(
  rawInput: string,
  skills: Skill[]
): { rows: ParsedIntakeRow[]; warnings: string[]; format: 'json' | 'csv' | 'empty' } {
  const clean = sanitizeInputText(rawInput, 20000);
  if (!clean) return { rows: [], warnings: [], format: 'empty' };

  const warnings: string[] = [];
  const rows: ParsedIntakeRow[] = [];

  if (clean.startsWith('[') || clean.startsWith('{')) {
    try {
      const parsed = JSON.parse(clean);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of list.slice(0, 50)) {
        const skillRaw = String(item.skill ?? item.skillId ?? item.subject ?? 'Python Coding');
        const norm = normalizeSkillByAlias(skillRaw, skills);
        const curRaw = item.currentLevel ?? item.level ?? item.current;
        const currentLevel =
          curRaw === null || curRaw === undefined || curRaw === ''
            ? null
            : Math.min(5, Math.max(0, Number(curRaw)));
        if (currentLevel === null || Number.isNaN(currentLevel)) {
          warnings.push(`Row for "${item.staffName ?? 'Unknown'}" missing skill level -> flagged "Needs data".`);
        }
        rows.push({
          schoolId: String(item.schoolId ?? 'SCH-01'),
          staffName: String(item.staffName ?? item.name ?? 'Imported Staff'),
          skillInput: skillRaw,
          normalizedSkillId: norm.skill?.id ?? null,
          normalizedSkillName: norm.skill?.name ?? 'Unmapped Skill (Verify)',
          matchedVia: norm.matchedVia,
          currentLevel: Number.isNaN(currentLevel as number) ? null : currentLevel,
          requiredLevel: Math.min(5, Math.max(1, Number(item.requiredLevel ?? 4) || 4)),
          weight: (Math.min(3, Math.max(1, Number(item.weight ?? 2) || 2)) as 1 | 2 | 3),
          periodsPerWeek: Math.max(0, Number(item.periodsPerWeek ?? 18) || 18),
        });
      }
      return { rows, warnings, format: 'json' };
    } catch {
      warnings.push('Input looked like JSON but failed parsing; attempting CSV line parse.');
    }
  }

  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const startIdx = lines[0]?.toLowerCase().includes('staff') || lines[0]?.toLowerCase().includes('skill') ? 1 : 0;

  for (let i = startIdx; i < Math.min(lines.length, startIdx + 50); i++) {
    const parts = lines[i].split(',').map((p) => p.trim());
    if (parts.length < 2) continue;
    const staffName = parts[0] || `Staff-${i}`;
    const skillRaw = parts[1] || 'Python Coding';
    const norm = normalizeSkillByAlias(skillRaw, skills);
    const curStr = parts[2];
    const parsedCur = curStr === undefined || curStr === '' || curStr.toLowerCase() === 'null' ? null : Number(curStr);
    const currentLevel =
      parsedCur === null || Number.isNaN(parsedCur) ? null : Math.min(5, Math.max(0, parsedCur));
    if (currentLevel === null) {
      warnings.push(`CSV line ${i + 1} (${staffName}) missing current skill level -> "Needs data".`);
    }
    rows.push({
      schoolId: parts[5] || 'SCH-01',
      staffName,
      skillInput: skillRaw,
      normalizedSkillId: norm.skill?.id ?? null,
      normalizedSkillName: norm.skill?.name ?? 'Unmapped Skill (Verify)',
      matchedVia: norm.matchedVia,
      currentLevel,
      requiredLevel: Math.min(5, Math.max(1, Number(parts[3] ?? 4) || 4)),
      weight: (Math.min(3, Math.max(1, Number(parts[4] ?? 2) || 2)) as 1 | 2 | 3),
      periodsPerWeek: Math.max(0, Number(parts[6] ?? 18) || 18),
    });
  }

  return { rows, warnings, format: 'csv' };
}
