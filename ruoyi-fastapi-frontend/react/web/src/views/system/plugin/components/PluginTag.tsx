import type { TagProps } from 'antd'
import { Tag } from 'antd'
import './style.css'

export default function PluginTag({
  type = 'info',
  effect = 'light',
  className = '',
  ...props
}: TagProps & { type?: string; effect?: string }) {
  return (
    <Tag
      {...props}
      className={`plugin-result-tag plugin-result-tag--${type} plugin-result-tag--${effect} ${className}`}
    />
  )
}
