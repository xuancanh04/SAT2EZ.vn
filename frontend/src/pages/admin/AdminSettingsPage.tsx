import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminSettings, useUpdateSetting } from '@/hooks/useAdmin'
import { vi } from '@/locales/vi'

const settingLabels: Record<string, string> = {
  site_name: vi.admin.siteName,
  maintenance_mode: vi.admin.maintenanceMode,
  max_quiz_attempts: vi.admin.maxQuizAttempts,
  default_time_limit: vi.admin.defaultTimeLimit,
}

export default function AdminSettingsPage() {
  const { data, isLoading, isError, refetch } = useAdminSettings()
  const updateSetting = useUpdateSetting()
  const [values, setValues] = useState<Record<string, string>>({})
  const [savedKey, setSavedKey] = useState<string | null>(null)

  useEffect(() => {
    if (data) {
      setValues(Object.fromEntries(data.map((s) => [s.key, s.value])))
    }
  }, [data])

  const handleSave = async (key: string) => {
    await updateSetting.mutateAsync({ key, value: values[key] ?? '' })
    setSavedKey(key)
    setTimeout(() => setSavedKey(null), 2000)
  }

  const groups = data?.reduce(
    (acc, s) => {
      if (!acc[s.group]) acc[s.group] = []
      acc[s.group].push(s)
      return acc
    },
    {} as Record<string, typeof data>,
  )

  return (
    <div className="space-y-6">
      <PageHeader title={vi.admin.settings} subtitle={vi.admin.settingsSubtitle} />

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && (!data || data.length === 0) && (
        <EmptyState message={vi.admin.settingsEmpty} />
      )}

      {groups &&
        Object.entries(groups).map(([group, settings]) => (
          <Card key={group}>
            <CardHeader>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {group}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {settings?.map((setting) => (
                <div key={setting.key} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Label>{settingLabels[setting.key] ?? setting.key}</Label>
                    {setting.type === 'boolean' ? (
                      <select
                        value={values[setting.key] ?? setting.value}
                        onChange={(e) =>
                          setValues((v) => ({ ...v, [setting.key]: e.target.value }))
                        }
                        className="h-10 w-full max-w-xs rounded-lg border border-input bg-background px-3 text-sm"
                      >
                        <option value="true">{vi.admin.on}</option>
                        <option value="false">{vi.admin.off}</option>
                      </select>
                    ) : (
                      <Input
                        type={setting.type === 'number' ? 'number' : 'text'}
                        value={values[setting.key] ?? setting.value}
                        onChange={(e) =>
                          setValues((v) => ({ ...v, [setting.key]: e.target.value }))
                        }
                      />
                    )}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleSave(setting.key)}
                    disabled={updateSetting.isPending}
                  >
                    {savedKey === setting.key ? vi.admin.settingsSaved : vi.admin.save}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
    </div>
  )
}
