import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useAdminCategoryOptions,
  useAdminQuiz,
  useAdminQuestions,
  useCreateQuiz,
  useUpdateQuiz,
  useSetQuizQuestions,
} from '@/hooks/useAdmin'
import { MathContent } from '@/components/math/MathContent'
import { vi } from '@/locales/vi'

const textareaClass =
  'flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30'

export default function AdminQuizEditorPage() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()

  const { data: categories } = useAdminCategoryOptions()
  const { data: quiz, isLoading, isError, refetch } = useAdminQuiz(isNew ? undefined : id)
  const createQuiz = useCreateQuiz()
  const updateQuiz = useUpdateQuiz()
  const setQuizQuestions = useSetQuizQuestions()

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [difficulty, setDifficulty] = useState('MEDIUM')
  const [estimatedTime, setEstimatedTime] = useState('60')
  const [timeLimit, setTimeLimit] = useState('')
  const [isMockTest, setIsMockTest] = useState(false)
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('DRAFT')
  const [passingScore, setPassingScore] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerSearch, setPickerSearch] = useState('')

  const { data: pickerQuestions } = useAdminQuestions({
    search: pickerSearch || undefined,
    categoryId: categoryId || undefined,
    status: 'PUBLISHED',
    limit: 30,
  })

  useEffect(() => {
    if (quiz) {
      setTitle(quiz.title)
      setSlug(quiz.slug)
      setDescription(quiz.description ?? '')
      setCategoryId(quiz.categoryId)
      setDifficulty(quiz.difficulty)
      setEstimatedTime(String(quiz.estimatedTime))
      setTimeLimit(quiz.timeLimit ? String(quiz.timeLimit) : '')
      setIsMockTest(quiz.isMockTest)
      setStatus(quiz.status)
      setPassingScore(quiz.passingScore ? String(quiz.passingScore) : '')
      setSelectedIds(quiz.questions.map((q) => q.id))
    }
  }, [quiz])

  useEffect(() => {
    if (isNew && categories?.length && !categoryId) {
      setCategoryId(categories[0].id)
    }
  }, [isNew, categories, categoryId])

  const saveMeta = async () => {
    const payload = {
      title,
      slug: slug || undefined,
      description: description || undefined,
      categoryId,
      difficulty,
      estimatedTime: Number(estimatedTime),
      timeLimit: timeLimit ? Number(timeLimit) : null,
      isMockTest,
      status,
      passingScore: passingScore ? Number(passingScore) : null,
    }
    if (isNew) {
      const created = await createQuiz.mutateAsync({
        ...payload,
        questionIds: selectedIds,
      })
      navigate(`/admin/quizzes/${created.id}`)
    } else {
      await updateQuiz.mutateAsync({ id: id!, ...payload })
    }
  }

  const saveQuestions = async () => {
    if (isNew) {
      await saveMeta()
      return
    }
    await setQuizQuestions.mutateAsync({ id: id!, questionIds: selectedIds })
  }

  const addQuestion = (qid: string) => {
    if (!selectedIds.includes(qid)) {
      setSelectedIds((prev) => [...prev, qid])
    }
  }

  const questionMap = useMemo(() => {
    const map = new Map<string, { id: string; content: string }>()
    quiz?.questions.forEach((q) => map.set(q.id, q))
    pickerQuestions?.data.forEach((q) => map.set(q.id, { id: q.id, content: q.content }))
    return map
  }, [quiz, pickerQuestions])

  const removeQuestion = (qid: string) => {
    setSelectedIds((prev) => prev.filter((x) => x !== qid))
  }

  const selectedQuestions = selectedIds
    .map((id) => questionMap.get(id))
    .filter(Boolean) as { id: string; content: string }[]

  if (!isNew && isLoading) {
    return <Skeleton className="h-96 w-full" />
  }

  if (!isNew && isError) {
    return <QueryErrorState onRetry={() => refetch()} />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/admin/quizzes">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {vi.admin.backToList}
        </Link>
      </Button>

      <PageHeader
        title={isNew ? vi.admin.createQuiz : vi.admin.editQuiz}
        subtitle={vi.admin.quizzesSubtitle}
      />

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-2">
            <Label>{vi.admin.quizTitle}</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>{vi.admin.quizSlug}</Label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto" />
          </div>
          <div className="space-y-2">
            <Label>{vi.admin.quizDescription}</Label>
            <textarea
              className={textareaClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{vi.admin.selectCategory}</Label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.difficulty}</Label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="EASY">Dễ</option>
                <option value="MEDIUM">Trung bình</option>
                <option value="HARD">Khó</option>
                <option value="EXPERT">Chuyên gia</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>{vi.admin.estimatedTime}</Label>
              <Input
                type="number"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.timeLimit}</Label>
              <Input
                type="number"
                value={timeLimit}
                onChange={(e) => setTimeLimit(e.target.value)}
                placeholder="—"
              />
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.passingScore}</Label>
              <Input
                type="number"
                value={passingScore}
                onChange={(e) => setPassingScore(e.target.value)}
                placeholder="—"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isMockTest}
                onChange={(e) => setIsMockTest(e.target.checked)}
              />
              {vi.admin.isMockTest}
            </label>
            <div className="flex items-center gap-2">
              <Label className="mb-0">{vi.admin.allStatus}</Label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED')
                }
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="DRAFT">{vi.admin.statusDraft}</option>
                <option value="PUBLISHED">{vi.admin.statusPublished}</option>
                <option value="ARCHIVED">{vi.admin.statusArchived}</option>
              </select>
            </div>
          </div>

          <Button
            onClick={saveMeta}
            disabled={createQuiz.isPending || updateQuiz.isPending || !title}
          >
            {vi.admin.save}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <Label className="text-base">{vi.admin.quizQuestions}</Label>
            <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(!pickerOpen)}>
              <Plus className="mr-1 h-4 w-4" />
              {vi.admin.addQuestions}
            </Button>
          </div>

          {pickerOpen && (
            <div className="space-y-3 rounded-lg border p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={vi.admin.searchQuestions}
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {pickerQuestions?.data
                  .filter((q) => !selectedIds.includes(q.id))
                  .map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      className="w-full rounded-md border px-3 py-2 text-left text-sm hover:bg-muted"
                      onClick={() => addQuestion(q.id)}
                    >
                      <MathContent content={q.content} className="line-clamp-1 block" />
                    </button>
                  ))}
              </div>
            </div>
          )}

          {selectedIds.length === 0 ? (
            <p className="text-sm text-muted-foreground">{vi.admin.noQuestionsInQuiz}</p>
          ) : (
            <div className="space-y-2">
              {selectedQuestions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-2 rounded-md border px-3 py-2"
                >
                  <div className="min-w-0">
                    <Badge variant="outline" className="mb-1">
                      #{i + 1}
                    </Badge>
                    <MathContent content={q.content} className="text-sm line-clamp-2 block" />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQuestion(q.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {isNew && (
                <p className="text-xs text-muted-foreground">
                  {selectedIds.length} câu đã chọn (lưu khi tạo bài)
                </p>
              )}
            </div>
          )}

          {!isNew && (
            <Button
              variant="secondary"
              onClick={saveQuestions}
              disabled={setQuizQuestions.isPending}
            >
              {vi.admin.saveQuestions}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
