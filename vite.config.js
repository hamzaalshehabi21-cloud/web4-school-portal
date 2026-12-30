import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// عند البناء للنشر على GitHub Pages تكون الأصول تحت مسار المستودع،
// وعلى Vercel وNetlify (يضبطان متغيري VERCEL وNETLIFY تلقائياً) وعلى الجذر المحلي تبقى على الجذر.
export default defineConfig(({ command }) => ({
  base: command === 'build' && !process.env.VERCEL && !process.env.NETLIFY ? '/web4-school-portal/' : '/',
  plugins: [react()],
}))
