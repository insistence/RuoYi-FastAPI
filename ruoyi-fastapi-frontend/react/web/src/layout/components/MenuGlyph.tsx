import {
  ApartmentOutlined,
  ApiOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BarChartOutlined,
  BellOutlined,
  BookOutlined,
  CloudServerOutlined,
  CodeOutlined,
  ControlOutlined,
  HomeOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  FolderOpenOutlined,
  FormOutlined,
  HistoryOutlined,
  KeyOutlined,
  LinkOutlined,
  LockOutlined,
  NodeIndexOutlined,
  OrderedListOutlined,
  ProfileOutlined,
  ScheduleOutlined,
  SettingOutlined,
  SolutionOutlined,
  TeamOutlined,
  ToolOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from '@ant-design/icons'
import SvgIcon from '@/components/SvgIcon'

const glyphs: Record<string, typeof UserOutlined> = {
  dashboard: HomeOutlined,
  system: SettingOutlined,
  monitor: DesktopOutlined,
  tool: ToolOutlined,
  guide: LinkOutlined,
  user: UserOutlined,
  peoples: TeamOutlined,
  'tree-table': OrderedListOutlined,
  tree: ApartmentOutlined,
  post: SolutionOutlined,
  dict: BookOutlined,
  edit: EditOutlined,
  message: BellOutlined,
  log: ProfileOutlined,
  documentation: FolderOpenOutlined,
  component: AppstoreOutlined,
  oauth: LockOutlined,
  online: EyeOutlined,
  job: ScheduleOutlined,
  druid: BarChartOutlined,
  server: CloudServerOutlined,
  redis: DatabaseOutlined,
  'redis-list': UnorderedListOutlined,
  chart: BarChartOutlined,
  form: FormOutlined,
  build: ToolOutlined,
  code: CodeOutlined,
  swagger: ApiOutlined,
  logininfor: HistoryOutlined,
  client: DesktopOutlined,
  resource: FileTextOutlined,
  scope: NodeIndexOutlined,
  session: ControlOutlined,
  grant: AuditOutlined,
  key: KeyOutlined,
}

export default function MenuGlyph({ name, className }: { name: string; className?: string }) {
  const Glyph = Object.hasOwn(glyphs, name) ? glyphs[name] : undefined
  return Glyph ? (
    <Glyph
      aria-hidden="true"
      className={className}
    />
  ) : (
    <SvgIcon
      iconClass={name}
      className={className}
    />
  )
}
