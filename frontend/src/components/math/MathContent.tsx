import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { parseMathSegments, renderLatex } from '@/lib/math'

interface MathContentProps {
  content: string
  className?: string
  as?: 'p' | 'span' | 'div'
  /** Giữ xuống dòng cho lời giải từng bước */
  preserveLineBreaks?: boolean
}

function MathLine({ content, className }: { content: string; className?: string }) {
  const segments = useMemo(() => parseMathSegments(content), [content])

  return (
    <span className={cn('math-content', className)}>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <span key={i}>{seg.content}</span>
        ) : (
          <span
            key={i}
            className={seg.display ? 'katex-display-wrapper' : 'katex-inline-wrapper'}
            dangerouslySetInnerHTML={{
              __html: renderLatex(seg.content, seg.display),
            }}
          />
        ),
      )}
    </span>
  )
}

export function MathContent({
  content,
  className,
  as: Tag = 'span',
  preserveLineBreaks = false,
}: MathContentProps) {
  if (preserveLineBreaks && content.includes('\n')) {
    const lines = content.split('\n')
    return (
      <div className={cn('math-content space-y-1', className)}>
        {lines.map((line, i) => (
          <div key={i}>
            <MathLine content={line} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <Tag className={cn('math-content', className)}>
      <MathLine content={content} />
    </Tag>
  )
}
