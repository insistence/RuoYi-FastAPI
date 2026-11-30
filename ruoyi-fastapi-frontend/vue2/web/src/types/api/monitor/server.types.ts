import type { IsoTimestamp } from '../contracts'

export interface ServerMonitor {
  cpu: CpuInfo | null
  py: PyInfo | null
  mem: MemoryInfo | null
  sys: SysInfo | null
  sysFiles: SysFiles[] | null
}

export interface CpuInfo {
  cpuNum?: number | null
  used?: number | null
  sys?: number | null
  free?: number | null
}

export interface MemoryInfo {
  total?: string | null
  used?: string | null
  free?: string | null
  usage?: number | null
}

export interface PyInfo extends MemoryInfo {
  name?: string | null
  version?: string | null
  startTime?: IsoTimestamp | null
  runTime?: string | null
  home?: string | null
}

export interface SysFiles {
  dirName?: string | null
  sysTypeName?: string | null
  typeName?: string | null
  total?: string | null
  used?: string | null
  free?: string | null
  usage?: string | null
}

export interface SysInfo {
  computerIp?: string | null
  computerName?: string | null
  osArch?: string | null
  osName?: string | null
  userDir?: string | null
}
