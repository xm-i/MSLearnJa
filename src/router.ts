import type { RouteRecordRaw, RouterScrollBehavior } from 'vue-router'
import { pages } from 'virtual:content'
import { modules } from './toc'
import AboutView from './views/AboutView.vue'
import HomeView from './views/HomeView.vue'
import ModuleView from './views/ModuleView.vue'
import NotFoundView from './views/NotFoundView.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomeView },
  { path: '/about/', component: AboutView },
  ...modules.map((module) => ({
    path: module.path,
    component: ModuleView,
    props: { module },
  })),
  ...pages.map((page) => ({ path: page.path, component: page.load })),
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]

/** 上に固定したヘッダーの分だけ、見出しの手前で止める（base.css の scroll-margin-top と同じ） */
const HEADER_OFFSET = 72

export const scrollBehavior: RouterScrollBehavior = (to, _from, savedPosition) => {
  if (savedPosition) return savedPosition
  return to.hash ? { el: to.hash, top: HEADER_OFFSET } : { top: 0 }
}
