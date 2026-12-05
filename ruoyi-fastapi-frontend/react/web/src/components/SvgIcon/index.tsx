import { iconUrls } from './icons'
import './style.css'
export default function SvgIcon({
  iconClass,
  style,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { iconClass: string }) {
  const src = iconUrls.get(iconClass)
  return src ? (
    <span
      aria-hidden="true"
      {...props}
      className={'svg-icon ' + className}
      style={{ '--svg-icon-url': `url("${src}")`, ...style }}
    />
  ) : null
}
