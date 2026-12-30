import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// عند البناء للنشر على GitHub Pages تكون الأصول تحت مسار المستودع،
// وفي التطوير المحلي تبقى على الجذر حتى يعمل localhost مباشرة.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/web4-school-portal/' : '/',
  plugins: [react()],
}))
