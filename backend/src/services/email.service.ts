import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { env } from '../config/env.js'

let transporter: Transporter | null = null

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })
  }
  return transporter
}

export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)
}

export async function sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(resetToken)}`

  const mail = getTransporter()
  if (!mail) {
    if (env.NODE_ENV === 'development') {
      console.log(`[email:dev] Password reset for ${to}: ${resetUrl}`)
    } else {
      console.warn(`[email] SMTP not configured — reset link for ${to} was not sent`)
    }
    return
  }

  await mail.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Đặt lại mật khẩu — SAT2EZ',
    text: [
      'Bạn đã yêu cầu đặt lại mật khẩu SAT2EZ.',
      '',
      `Mở liên kết sau (có hiệu lực 1 giờ): ${resetUrl}`,
      '',
      'Nếu bạn không yêu cầu, hãy bỏ qua email này.',
    ].join('\n'),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#1e3a8a;margin:0 0 16px">Đặt lại mật khẩu SAT2EZ</h2>
        <p>Bạn đã yêu cầu đặt lại mật khẩu. Nhấn nút bên dưới để tiếp tục (liên kết có hiệu lực 1 giờ):</p>
        <p style="margin:24px 0">
          <a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
            Đặt lại mật khẩu
          </a>
        </p>
        <p style="color:#64748b;font-size:14px">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
      </div>
    `,
  })
}
