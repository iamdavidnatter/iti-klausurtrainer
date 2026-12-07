export function choice(number, pages, prompt, right, wrong, why) {
  return {
    number, pages, prompt, why,
    kind: right.length === 1 ? 'single' : 'multi',
    options: [...right, ...wrong],
    solution: right,
  };
}

export function truth(number, pages, prompt, correct, why) {
  return {
    number, pages, prompt, why, kind: 'truth',
    options: ['Wahr', 'Falsch'], solution: [correct ? 'Wahr' : 'Falsch'],
  };
}

export function order(number, pages, prompt, steps, why) {
  return { number, pages, prompt, why, kind: 'order', options: steps, solution: steps };
}

export function matching(number, pages, prompt, pairs, why) {
  const values = pairs.map(([, value]) => value);
  return {
    number, pages, prompt, why, kind: 'match',
    labels: pairs.map(([label]) => label), options: values, solution: values,
  };
}

// A question keeps its option order across catalogs, reloads and reviews.
export function prepareQuestion(raw, module, origin) {
  const id = [origin, module, raw.number].join('-');
  const options = [...raw.options];
  if (raw.kind !== 'truth') {
    let seed = 2166136261;
    for (const char of id) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
    for (let i = options.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 4294967296) * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    if (['order', 'match'].includes(raw.kind) && options.every((v, i) => v === raw.solution[i])) {
      options.push(options.shift());
    }
  }
  return { ...raw, id, module, origin, options };
}

export function isComplete(question, picks = []) {
  if (!Array.isArray(picks) || !picks.length || new Set(picks).size !== picks.length) return false;
  if (!picks.every(value => question.options.includes(value))) return false;
  if (question.kind === 'multi') return true;
  return picks.length === question.solution.length;
}

export function isCorrect(question, picks = []) {
  if (!isComplete(question, picks) || picks.length !== question.solution.length) return false;
  if (question.kind === 'multi') return question.solution.every(value => picks.includes(value));
  return question.solution.every((value, i) => picks[i] === value);
}
