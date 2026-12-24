import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes, scrollBehavior } from './router'
import './styles/base.css'
import './styles/prose.css'

export const createApp = ViteSSG(
  App,
  { routes, scrollBehavior, base: import.meta.env.BASE_URL },
  undefined,
  // 書き出した HTML をそのまま引き継ぐ。指定しないと、読み込み後に画面を作り直してしまう
  { hydration: true },
)
