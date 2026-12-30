import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// عند البناء للنشر على GitHub Pages تكون الأصول تحت مسار المستودع،
// وعلى Vercel (يضبط متغير البيئة VERCEL تلقائياً) وعلى الجذر المحلي تبقى على الجذر.
export default defineConfig(({ command }) => ({
  base: command === 'build' && !process.env.VERCEL ? '/web4-school-portal/' : '/',
  plugins: [react()],
}))
