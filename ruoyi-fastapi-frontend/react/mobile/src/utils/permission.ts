import { useUserStore } from '@/store'
export function checkPermi(values: readonly string[]) {
  const { permissions } = useUserStore.getState()
  return !!values?.length && permissions.some((item) => item === '*:*:*' || values.includes(item))
}
export function checkRole(values: readonly string[]) {
  const { roles } = useUserStore.getState()
  return !!values?.length && roles.some((item) => item === 'admin' || values.includes(item))
}
