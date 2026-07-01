import { Globe, Moon, User } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { vi } from '@/locales/vi'

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader title={vi.settings.title} subtitle={vi.settings.subtitle} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" />
                {vi.settings.account}
              </CardTitle>
              <Badge variant="secondary">{vi.common.comingSoon}</Badge>
            </div>
            <CardDescription>{vi.settings.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Đổi mật khẩu, cập nhật email và quản lý thông tin cá nhân sẽ sớm có mặt.
          </CardContent>
        </Card>
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Globe className="h-4 w-4 text-primary" />
              {vi.settings.language}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-4 py-3">
              <span className="text-sm font-medium">{vi.settings.languageValue}</span>
              <Badge>Đang dùng</Badge>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60 shadow-sm md:col-span-2 lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Moon className="h-4 w-4 text-primary" />
                {vi.settings.appearance}
              </CardTitle>
              <Badge variant="secondary">{vi.common.comingSoon}</Badge>
            </div>
            <CardDescription>{vi.settings.darkMode}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Chế độ sáng/tối và tùy chỉnh giao diện đang được phát triển.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
