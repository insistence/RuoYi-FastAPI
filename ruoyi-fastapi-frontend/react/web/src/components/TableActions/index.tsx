import type { ButtonProps } from 'antd'
import { Button, Tooltip } from 'antd'
import TableActionIcon from './TableActionIcon'

type ActionTone = 'primary' | 'success' | 'danger' | 'warning' | 'info'

const symbolTones: Record<string, ActionTone | undefined> = {
  Edit: 'success',
  Delete: 'danger',
  DeleteFilled: 'danger',
  CircleClose: 'danger',
  Download: 'warning',
}

// Permission gates and tooltips do not add spacing wrappers around hidden actions.
export default function TableActions({
  children,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`ruoyi-table-actions ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}

export function TableAction({
  children,
  iconOnly = false,
  symbol,
  icon,
  tone,
  danger = false,
  tooltip,
  className = '',
  ...props
}: ButtonProps & {
  iconOnly?: boolean
  symbol?: string
  tone?: ActionTone
  tooltip?: React.ReactNode | false
}) {
  const label = props['aria-label'] ?? (typeof children === 'string' ? children.trim() : undefined)
  const actionTone = danger ? 'danger' : (tone ?? symbolTones[symbol ?? ''] ?? 'primary')
  const button = (
    <Button
      {...props}
      type="link"
      danger={danger}
      aria-label={iconOnly ? label : props['aria-label']}
      className={`ruoyi-table-action ruoyi-table-action--${actionTone} ${className}`}
      icon={symbol ? <TableActionIcon name={symbol} /> : icon}
    >
      {iconOnly ? null : children}
    </Button>
  )
  return iconOnly && tooltip !== false ? (
    <Tooltip title={tooltip ?? label}>
      {props.disabled ? <span className="ruoyi-table-action-disabled">{button}</span> : button}
    </Tooltip>
  ) : (
    button
  )
}
