import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
} from '@/hooks/useAdmin'
import { difficultyLabel } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

const textareaClass =
  'flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30'

type FormState = {
  name: string
  slug: string
  description: string
  difficulty: string
  estimatedTime: string
  sortOrder: string
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  description: '',
  difficulty: 'MEDIUM',
  estimatedTime: '30',
  sortOrder: '0',
}

export default function AdminCategoriesPage() {
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const { data, isLoading, isError, refetch } = useAdminCategories({
    search: search || undefined,
    limit: 50,
    sortBy: 'sortOrder',
    sortOrder: 'asc',
  })
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (cat: {
    id: string
    name: string
    slug: string
    description: string | null
    difficulty: string
    estimatedTime: number
    sortOrder: number
  }) => {
    setEditingId(cat.id)
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? '',
      difficulty: cat.difficulty,
      estimatedTime: String(cat.estimatedTime),
      sortOrder: String(cat.sortOrder),
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || undefined,
      difficulty: form.difficulty,
      estimatedTime: Number(form.estimatedTime),
      sortOrder: Number(form.sortOrder),
    }
    if (editingId) {
      await updateCategory.mutateAsync({ id: editingId, ...payload })
    } else {
      await createCategory.mutateAsync(payload)
    }
    setDialogOpen(false)
  }

  const toggleActive = (id: string, isActive: boolean) => {
    updateCategory.mutate({ id, isActive: !isActive })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={vi.admin.categories} subtitle={vi.admin.categoriesSubtitle} />
        <Button onClick={openCreate} className="shrink-0">
          <Plus className="mr-2 h-4 w-4" />
          {vi.admin.addCategory}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={vi.admin.categoriesSearch}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 pl-9"
        />
      </div>

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState message={vi.admin.categoriesEmpty} />
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((cat) => (
            <Card key={cat.id} className={cn(!cat.isActive && 'opacity-70')}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{cat.name}</p>
                    <Badge variant={cat.isActive ? 'outline' : 'destructive'}>
                      {cat.isActive ? vi.admin.active : vi.admin.inactive}
                    </Badge>
                    <Badge variant="secondary">{difficultyLabel(cat.difficulty as 'EASY')}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">/{cat.slug}</p>
                  {cat.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{cat.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {cat.questionCount} {vi.admin.questions} · {cat.quizCount} quiz ·{' '}
                    {cat.estimatedTime} phút
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                    {vi.admin.edit}
                  </Button>
                  <Button
                    size="sm"
                    variant={cat.isActive ? 'secondary' : 'default'}
                    disabled={updateCategory.isPending}
                    onClick={() => toggleActive(cat.id, cat.isActive)}
                  >
                    {cat.isActive ? vi.admin.deactivate : vi.admin.activate}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? vi.admin.editCategory : vi.admin.addCategory}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{vi.admin.categoryName}</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.categorySlug}</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="auto"
              />
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.categoryDescription}</Label>
              <textarea
                className={textareaClass}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{vi.admin.difficulty}</Label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="EASY">Dễ</option>
                  <option value="MEDIUM">Trung bình</option>
                  <option value="HARD">Khó</option>
                  <option value="EXPERT">Chuyên gia</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>{vi.admin.estimatedTime}</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.estimatedTime}
                  onChange={(e) => setForm((f) => ({ ...f, estimatedTime: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{vi.admin.sortOrder}</Label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {vi.admin.cancel}
              </Button>
              <Button
                type="submit"
                disabled={createCategory.isPending || updateCategory.isPending}
              >
                {vi.admin.save}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
