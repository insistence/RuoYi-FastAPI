export interface UserState {
  token: string
  appTimezone: string
  timeZone: string
  id: string | number
  name: string
  avatar: string
  roles: string[]
  permissions: string[]
}

export interface RootState {
  user: UserState
}
