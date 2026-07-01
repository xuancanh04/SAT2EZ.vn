import katex from 'katex'

export type MathSegment =
  | { type: 'text'; content: string }
  | { type: 'math'; content: string; display: boolean }

/** Tách chuỗi thành đoạn text và LaTeX ($...$ / $$...$$). */
export function parseMathSegments(text: string): MathSegment[] {
  if (!text) return []

  const segments: MathSegment[] = []
  const regex = /\$\$([^$]+)\$\$|\$([^$]+)\$/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: text.slice(lastIndex, match.index) })
    }
    const latex = match[1] ?? match[2]
    segments.push({
      type: 'math',
      content: latex,
      display: match[1] !== undefined,
    })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', content: text.slice(lastIndex) })
  }

  return segments.length > 0 ? segments : [{ type: 'text', content: text }]
}

export function renderLatex(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
      trust: false,
    })
  } catch {
    return latex
  }
}

export function hasMathDelimiters(text: string): boolean {
  return /\$[^$]+\$/.test(text)
}
