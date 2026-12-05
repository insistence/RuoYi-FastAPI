import VueRouter from 'vue-router'
import type { RawLocation } from 'vue-router'
import { expect, it } from 'vitest'
import { restoreVisitedViews, serializeVisitedViews } from '@/utils/tagsView'

const router = new VueRouter({
  mode: 'abstract',
  routes: [
    { path: '/', name: 'home', component: {}, meta: { title: 'Home', affix: true } },
    { path: '/users', name: 'users', component: {}, meta: { title: 'Users' } },
  ],
})
function resolveRoute(location: RawLocation) {
  const { route } = router.resolve(location)
  return { ...route, meta: route.meta ?? {} }
}

it('restores the query, hash and custom title of user-opened tabs', () => {
  const users = { ...resolveRoute('/users?page=2#active'), customTitle: 'Active users' }
  const saved = serializeVisitedViews([resolveRoute('/'), users])
  const restored = restoreVisitedViews(saved, resolveRoute)

  expect(restored).toHaveLength(1)
  expect(restored[0]).toMatchObject({
    name: 'users',
    query: { page: '2' },
    hash: '#active',
    customTitle: 'Active users',
  })
})

it('drops unavailable tabs while retaining routes that still exist', () => {
  const saved = { version: 1, views: [null, { path: '/retired' }, { path: '/users' }] }
  const restored = restoreVisitedViews(saved, resolveRoute)
  expect(restored.map((view) => view.name)).toEqual(['users'])
})
