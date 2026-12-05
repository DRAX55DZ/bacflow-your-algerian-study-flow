/** Hand-written expression evaluator for Nova's calculator (no eval, no AI). */
export function calcEvaluate(expr: string): number | null {
  const toks = expr.match(/\d+\.?\d*|\.\d+|[+\-*/]/g);
  if (!toks || toks.length === 0) return null;

  // First pass: * and / (higher precedence).
  const first: (string | number)[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!;
    if (t === "*" || t === "/") {
      if (first.length === 0) return null;
      const a = first.pop();
      const b = Number(toks[++i]);
      if (typeof a !== "number" || !Number.isFinite(b)) return null;
      if (t === "/" && b === 0) return null;
      first.push(t === "*" ? a * b : a / b);
    } else if (t === "+" || t === "-") {
      if (first.length === 0) first.push(0); // allow a leading sign
      first.push(t);
    } else {
      const n = Number(t);
      if (!Number.isFinite(n)) return null;
      first.push(n);
    }
  }

  // Second pass: + and -.
  let acc = first[0];
  if (typeof acc !== "number") return null;
  for (let i = 1; i < first.length; i += 2) {
    const op = first[i];
    const b = first[i + 1];
    if (typeof b !== "number") return null;
    if (op === "+") acc += b;
    else if (op === "-") acc -= b;
    else return null;
  }
  return Number.isFinite(acc) ? acc : null;
}

/** Trim float noise so 0.1 + 0.2 shows 0.3, not 0.30000000000000004. */
export function calcFormat(v: number): string {
  return String(Math.round(v * 1e10) / 1e10);
}
