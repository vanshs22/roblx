// Shared rule policy for the critics: severity tiers, purpose tags, reference-band thresholds, waivers and the score.
//
//   ERROR  always wrong, whatever the genre: it blocks the build (broken story structure, a shot with no purpose, a hold longer than any
//          reference ever shows, an invalid waiver). Geometry and continuity ERRORs (teleports, clipping, a face turned away, a caption on a face)
//          live in C0/C2/C3/C11 and keep their tier.
//   WARN   style numbers (cut rate, shot length, size mix, effects): shown in the report, they cost score, they never block.
//   INFO   taste: shown, free.
//
// Numbers come from data/reference-bands.json (tools/ref_bands.py), never from constants in a critic.
import fs from 'node:fs';

const BANDS = new URL('../../skills/roblox-story-studio/data/reference-bands.json', import.meta.url);
let cache; export const bands = () => (cache ||= JSON.parse(fs.readFileSync(BANDS)));

export const TAGS = ['hook', 'rule', 'example', 'consequence', 'twist', 'reveal', 'dread', 'reaction', 'payoff', 'establish', 'insert', 'button', 'threat'];
export const HOLD_TAGS = new Set(['reveal', 'dread']);   // 'threat' is a cut target (whip), not a hold                       // a static hold is allowed on these
export const NO_READ_TAGS = new Set(['reaction', 'hook', 'insert', 'button']);   // read-time is not judged on these

// default tier per rule (a critic may escalate one finding with {tier:'error'})
export const RULE_TIER = {
  // story structure
  story_job: 'error', story_hook: 'error', story_ending: 'error', story_cliche: 'error', story_peaks: 'error', no_why: 'error',
  waiver_invalid: 'error', waiver_limit: 'error',
  // edit numbers: style
  cut_rate: 'warn', median_shot: 'warn', long_shot: 'warn', length: 'warn', size_run: 'warn', plain_cuts: 'warn', no_punch: 'warn', no_fx: 'warn',
  fx_overuse: 'warn', solo_share: 'warn', crowd_shots: 'warn', moving_share: 'warn', static_subject: 'warn', peak_unmarked: 'warn', hook_event: 'warn',
  arc: 'warn', no_establish: 'warn', dutch_unmotivated: 'warn', dutch_many: 'warn', whip_unmotivated: 'warn', whip_close: 'warn', whip_calm: 'warn', line_180: 'warn', variety: 'warn', one_point_off: 'warn', tag_unknown: 'warn', hook_late: 'warn', payoff_early: 'warn', reaction_shape: 'warn', rule_shape: 'warn',
  // script (C13)
  script_hook_late: 'warn', script_fragments: 'warn', script_long_fragment: 'warn', script_person: 'warn', script_tense: 'warn', script_structure: 'warn', script_order: 'warn', script_part_tag: 'warn', script_end_card: 'warn',
  // word-to-picture (C16): a declared hero row that fails is an ERROR (the author promised the picture)
  word_hero_missing: 'error', word_hero_small: 'error', word_hero_late: 'error', word_hero_unspoken: 'error', word_hero_subject: 'error', word_hero_short: 'warn', subject_run: 'error', subject_share: 'error', state_no_change: 'error', near_duplicate: 'warn', hook_no_character: 'warn', state_screen_only: 'warn', state_no_change_door: 'warn', word_hero_undeclared: 'warn',
  // taste
  no_loop: 'info', untagged: 'info', script_cliffhanger: 'info', waiver_used: 'info',
};
// geometry rules that C3 reports; listed so a profile can still ask for a different tier
export const GEOMETRY_TIER = { too_small: 'error', read_time: 'warn', teleport: 'error', pop: 'warn' };

export const pickPace = (bible = {}, duration = 0) => bible.pace || (duration && duration < 60 ? 'reel_short' : 'episode');

// Gate = old plan_gate + genre block, then the pace band from the references overrides every pacing key.
export function resolveGate(planGate, bible = {}, duration = 0) {
  const genre = planGate.profiles?.[bible.profile] || {}, pace = pickPace(bible, duration), P = bands().profiles[pace];
  if (!P) throw new Error(`unknown pace profile "${pace}" (use ${Object.keys(bands().profiles).join(', ')})`);
  const { profiles, ...base } = planGate;
  // A series part that is not the last one ends on a cliffhanger: the turn and payoff belong to a later part (bible.part = {n, final?}), so they are not required here.
  const series = bible.part?.n && !bible.part.final ? { required_jobs: (base.required_jobs || []).filter(j => ['hook', 'rule', 'want', 'crisis'].includes(j)), tries_min: 0, peaks_min: 1, series: true } : {};
  // A teaser (under 15 s) is a hook, a rule and a cliffhanger: no want/crisis/turn/payoff, and the pace length band does not apply.
  const teaser = duration > 0 && duration < 15 ? { required_jobs: ['hook', 'rule'], tries_min: 0, peaks_min: 1, teaser: true } : {};
  return { ...base, ...genre, ...series, ...teaser, pace, bands: P, cuts_per_10s: P.cuts_per_10s_fine, median_shot: P.median_shot_fine_s, hold_warn: P.max_hold_s[1],
    hold_hard: +(2 * bands().global.max_hold_s).toFixed(1),   // twice the longest real hold in any reference (fine pass): always wrong
    length_s: teaser.teaser ? [5, 15] : P.duration_s, hook_s: 3 };
}

// Reading time for the new things in a shot. One definition for C1 and C3 so they cannot disagree.
export const readNeed = (I, factor = 1) => (0.5 + 0.35 * (I.elements ?? I.subjects.length) + (I.newPlace ? 1 : 0)) * factor;

// Waivers: a story card (bible.waivers) may waive ONE named rule, with a written reason. It stays in the report and costs score.
export const WAIVER_COST = 10;
export function checkWaivers(bible = {}, knownRules = Object.keys(RULE_TIER)) {
  const list = bible.waivers || [], problems = [];
  if (list.length > 1) problems.push({ rule: 'waiver_limit', msg: `${list.length} waivers; a story card may waive one rule` });
  for (const w of list.slice(0, 1)) {
    if (!knownRules.includes(w.rule)) problems.push({ rule: 'waiver_invalid', msg: `waiver names "${w.rule}", which is not a rule (known: ${knownRules.join(', ')})` });
    else if (RULE_TIER[w.rule] === 'error' && w.rule.startsWith('waiver')) problems.push({ rule: 'waiver_invalid', msg: 'a waiver cannot waive the waiver rules' });
    if (!w.reason || w.reason.trim().split(/\s+/).length < 6) problems.push({ rule: 'waiver_invalid', msg: `waiver for "${w.rule}" needs a written reason of at least 6 words` });
  }
  return { valid: problems.length === 0, problems, waiver: problems.length ? null : list[0] || null };
}

export const score = ({ errors, warns, waived }) => Math.max(0, 100 - 20 * errors.length - Math.min(30, 2 * warns.length) - WAIVER_COST * waived.length);

// The pacing findings that can be computed from numbers alone (a timeline's, or a finished video's): the same function judges our plan and the references.
// m = { cuts_per_10s, median_shot, duration, max_hold } (fine measurement: every cut counted). Returns [{rule, tier, msg}].
export function bandFindings(m, G) {
  const out = [], [clo, chi] = G.cuts_per_10s, [mlo, mhi] = G.median_shot, [dlo, dhi] = G.length_s, tier = r => G.severity?.[r] || RULE_TIER[r] || 'warn';
  if (m.cuts_per_10s < clo) out.push({ rule: 'cut_rate', tier: tier('cut_rate'), msg: `${m.cuts_per_10s} cuts per 10 s is under the ${G.pace} band ${clo}-${chi} (every cut counted): fine for dread, slow for a plain scene` });
  else if (m.cuts_per_10s > chi) out.push({ rule: 'cut_rate', tier: tier('cut_rate'), msg: `${m.cuts_per_10s} cuts per 10 s is above the ${G.pace} band ${clo}-${chi}: the viewer may not read it` });
  if (m.median_shot < mlo || m.median_shot > mhi) out.push({ rule: 'median_shot', tier: tier('median_shot'), msg: `median shot ${m.median_shot} s is outside the ${G.pace} band ${mlo}-${mhi} s` });
  if (m.duration < dlo || m.duration > dhi) out.push({ rule: 'length', tier: tier('length'), msg: `${Math.round(m.duration)} s is outside the ${G.pace} length ${dlo}-${dhi} s` });
  if (m.max_hold > G.hold_hard) out.push({ rule: 'long_shot', tier: 'error', msg: `a ${m.max_hold} s hold is longer than any hold in the references (max real hold ${(G.hold_hard / 2).toFixed(1)} s)` });
  else if (m.max_hold > G.hold_warn) out.push({ rule: 'long_shot', tier: tier('long_shot'), msg: `a ${m.max_hold} s hold is above the ${G.pace} hold of ${G.hold_warn} s` });
  return out;
}
