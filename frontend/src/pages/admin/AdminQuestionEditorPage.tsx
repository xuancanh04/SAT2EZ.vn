import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useAdminCategoryOptions,
  useAdminQuestion,
  useCreateQuestion,
  useUpdateQuestion,
  type AnswerInput,
} from '@/hooks/useAdmin'
import { vi } from '@/locales/vi'

const textareaClass =
  'flex min-h-[100px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30'

const defaultAnswers: AnswerInput[] = [
  { content: '', isCorrect: true },
  { content: '', isCorrect: false },
  { content: '', isCorrect: false },
  { content: '', isCorrect: false },
]

export default function AdminQuestionEditorPage() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()

  const { data: categories } = useAdminCategoryOptions()
  const { data: question, isLoading, isError, refetch } = useAdminQuestion(isNew ? undefined : id)
  const createQuestion = useCreateQuestion()
  const updateQuestion = useUpdateQuestion()

  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [knowledgeArea, setKnowledgeArea] = useState('')
  const [difficulty, setDifficulty] = useState('MEDIUM')
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT')
  const [explanation, setExplanation] = useState('')
  const [stepByStep, setStepByStep] = useState('')
  const [hint, setHint] = useState('')
  const [answers, setAnswers] = useState<AnswerInput[]>(defaultAnswers)

  useEffect(() => {
    if (question) {
      setContent(question.content)
      setCategoryId(question.categoryId)
      setKnowledgeArea(question.knowledgeArea ?? '')
      setDifficulty(question.difficulty)
      setStatus(question.status)
      setExplanation(question.explanation ?? '')
      setStepByStep(question.stepByStep ?? '')
      setHint(question.hint ?? '')
      setAnswers(
        question.answers.map((a) => ({ content: a.content, isCorrect: a.isCorrect })),
      )
    }
  }, [question])

  useEffect(() => {
    if (isNew && categories?.length && !categoryId) {
      setCategoryId(categories[0].id)
    }
  }, [isNew, categories, categoryId])

  const setCorrect = (index: number) => {
    setAnswers((prev) => prev.map((a, i) => ({ ...a, isCorrect: i === index })))
  }

  const updateAnswer = (index: number, content: string) => {
    setAnswers((prev) => prev.map((a, i) => (i === index ? { ...a, content } : a)))
  }

  const addAnswer = () => {
    if (answers.length < 6) {
      setAnswers((prev) => [...prev, { content: '', isCorrect: false }])
    }
  }

  const removeAnswer = (index: number) => {
    if (answers.length <= 2) return
    setAnswers((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (!next.some((a) => a.isCorrect)) next[0].isCorrect = true
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      content,
      categoryId,
      knowledgeArea: knowledgeArea || undefined,
      difficulty,
      status,
      explanation: explanation || undefined,
      stepByStep: stepByStep || undefined,
      hint: hint || undefined,
      answers: answers.filter((a) => a.content.trim()),
    }
    if (isNew) {
      await createQuestion.mutateAsync(payload)
      navigate('/admin/questions')
    } else {
      await updateQuestion.mutateAsync({ id: id!, ...payload })
      navigate('/admin/questions')
    }
  }

  if (!isNew && isLoading) {
    return <Skeleton className="h-96 w-full" />
  }

  if (!isNew && isError) {
    return <QueryErrorState onRetry={() => refetch()} />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/admin/questions">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {vi.admin.backToList}
        </Link>
      </Button>

      <PageHeader
        title={isNew ? vi.admin.addQuestion : vi.admin.editQuestion}
        subtitle={vi.admin.questionsSubtitle}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="space-y-2">
              <Label>{vi.admin.questionContent}</Label>
              <textarea
                className={textareaClass}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{vi.admin.selectCategory}</Label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  required
                >
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>{vi.admin.knowledgeArea}</Label>
                <Input
                  value={knowledgeArea}
                  onChange={(e) => setKnowledgeArea(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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
              <div className="space-y-2">
                <Label>{vi.admin.allStatus}</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="DRAFT">{vi.admin.statusQuestionDraft}</option>
                  <option value="PUBLISHED">{vi.admin.statusQuestionPublished}</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{vi.admin.explanation}</Label>
              <textarea
                className={textareaClass}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>{vi.admin.stepByStep}</Label>
              <textarea
                className={textareaClass}
                value={stepByStep}
                onChange={(e) => setStepByStep(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>{vi.admin.hint}</Label>
              <Input value={hint} onChange={(e) => setHint(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <Label className="text-base">{vi.admin.answers}</Label>
              <Button type="button" variant="outline" size="sm" onClick={addAnswer}>
                <Plus className="mr-1 h-4 w-4" />
                {vi.admin.addAnswer}
              </Button>
            </div>

            {answers.map((answer, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correct"
                  checked={answer.isCorrect}
                  onChange={() => setCorrect(index)}
                  className="h-4 w-4"
                  title={vi.admin.correctAnswer}
                />
                <Input
                  value={answer.content}
                  onChange={(e) => updateAnswer(index, e.target.value)}
                  placeholder={`Đáp án ${index + 1}`}
                  required={index < 2}
                  className="flex-1"
                />
                {answers.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeAnswer(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to="/admin/questions">{vi.admin.cancel}</Link>
          </Button>
          <Button type="submit" disabled={createQuestion.isPending || updateQuestion.isPending}>
            {vi.admin.save}
          </Button>
        </div>
      </form>
    </div>
  )
}
