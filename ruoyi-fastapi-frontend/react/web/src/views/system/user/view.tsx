import type { User, UserDetail } from '@/types/api/system/user.types'
import type { ReactNode } from 'react'
import type { EntityId } from '@/types/api/contracts'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import './view.css'
import { useEffect, useState } from 'react'
import { Drawer, Spin, Row, Col, Tag } from 'antd'
import { getUser } from '@/api/system/user'
import { useDict } from '@/utils/dict'
import { parseTime, selectDictLabel } from '@/utils/ruoyi'
function idSet(ids?: readonly EntityId[] | string | null) {
  const values = typeof ids === 'string' ? ids.split(',') : (ids ?? [])
  return new Set(values.map((id) => String(id).trim()))
}

export default function UserView({
  userId,
  onClose,
}: {
  userId: EntityId | null
  onClose: () => void
}) {
  useI18n()

  const [result, setResult] = useState<UserDetail | null>(null),
    [loading, setLoading] = useState(false)
  const { sys_user_sex } = useDict('sys_user_sex')
  useEffect(() => {
    if (userId == null) return
    let active = true
    setLoading(true)
    getUser(userId)
      .then((result) => {
        if (active) setResult(result)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [userId])
  const user: Partial<User> = result?.data ?? {}
  const postIds = idSet(result?.postIds ?? user.postIds)
  const roleIds = idSet(result?.roleIds ?? user.roleIds)
  const posts =
    result?.posts
      .flatMap((item) =>
        item?.postId != null && postIds.has(String(item.postId)) && item.postName
          ? [item.postName]
          : []
      )
      .join('、') || t('system:user.noPosts')
  const roles =
    result?.roles
      .flatMap((item) =>
        item?.roleId != null && roleIds.has(String(item.roleId)) && item.roleName
          ? [item.roleName]
          : []
      )
      .join('、') || t('system:user.noRoles')
  const sections: [string, [string, ReactNode, number?][]][] = [
    [
      t('common:basicInfo'),
      [
        [t('system:user.username'), user.nickName],
        [t('system:department'), user.dept?.deptName],
        [t('system:user.phone'), user.phonenumber],
        [t('system:user.email'), user.email],
        [t('system:loginAccount'), user.userName],
        [
          t('system:user.status'),
          <Tag
            className="dict-tag"
            color={user.status === '0' ? 'success' : 'error'}
          >
            {user.status === '0' ? t('layout:notices.active') : t('common:disable')}
          </Tag>,
        ],
        [t('system:user.post'), posts],
        [t('system:user.gender'), selectDictLabel(sys_user_sex, user.sex) || '-'],
        [t('system:user.role'), roles, 24],
      ],
    ],
    [
      t('system:otherInformation'),
      [
        [t('system:shared.createdBy'), user.createBy],
        [t('common:createdTime'), parseTime(user.createTime)],
        [t('system:user.updatedBy'), user.updateBy],
        [t('common:updatedTime'), parseTime(user.updateTime)],
        [t('system:user.lastSignInIp'), user.loginIp],
        [t('system:user.lastSignInTime'), parseTime(user.loginDate)],
        [t('common:remark'), user.remark, 24],
      ],
    ],
  ]
  return (
    <Drawer
      rootClassName="user-detail-drawer"
      title={t('system:user.userDetails')}
      open={userId != null}
      onClose={onClose}
      size="68%"
    >
      <Spin spinning={loading}>
        <div className="drawer-content">
          {sections.map(([heading, fields]) => (
            <section key={heading}>
              <h4 className="section-header">{heading}</h4>
              <Row gutter={20}>
                {fields.map(([label, children, span = 12]) => (
                  <Col
                    key={label}
                    span={span}
                  >
                    <div className="info-item">
                      <label className="info-label">{label}：</label>
                      <span className="info-value plaintext">{children ?? ''}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          ))}
        </div>
      </Spin>
    </Drawer>
  )
}
