import { Bookmark } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useBookmarks } from '@/hooks/useDemo'
import { MathContent } from '@/components/math/MathContent'
import { difficultyLabel } from '@/lib/i18n'
import { vi } from '@/locales/vi'

export default function BookmarksPage() {
  const { data, isLoading, isError, refetch } = useBookmarks()

  return (
    <div className="space-y-6">
      <PageHeader title={vi.bookmarks.title} subtitle={vi.bookmarks.subtitle} />
      {isLoading && <Skeleton className="h-48 w-full" />}
      {isError && <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />}
      {!isLoading && !isError && (!data || data.length === 0) && (
        <EmptyState message={vi.bookmarks.empty} />
      )}
      {data && data.length > 0 && (
        <div className="space-y-4">
          {data.map((b: {
            id: string
            content: string
            knowledgeArea: string
            difficulty: string
            categoryName: string
            correctAnswer: string
            note: string
          }) => (
            <Card key={b.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base leading-snug font-normal">
                    <MathContent content={b.content} />
                  </CardTitle>
                  <Bookmark className="h-5 w-5 shrink-0 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                  <span>{b.categoryName}</span>
                  <span>{difficultyLabel(b.difficulty as 'EASY')}</span>
                  <span>{b.knowledgeArea}</span>
                </div>
                <p>
                  <strong>Đáp án đúng:</strong>{' '}
                  <MathContent content={b.correctAnswer} />
                </p>
                {b.note && <p className="text-muted-foreground">{b.note}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
