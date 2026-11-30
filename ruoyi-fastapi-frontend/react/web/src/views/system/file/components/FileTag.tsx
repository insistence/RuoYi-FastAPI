import type { TagProps } from 'antd'
import { Tag } from 'antd'
import './style.css'

export default function FileTag({
  type = 'primary',
  effect = 'light',
  ...props
}: TagProps & { type?: string; effect?: string }) {
  return (
    <Tag
      {...props}
      className={`file-tag file-tag--${type} file-tag--${effect}`}
    />
  )
}
