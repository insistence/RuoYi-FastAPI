import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import image from '@/assets/401_images/401.gif'
import './style.css'

export default function Forbidden() {
  useI18n()
  const navigate = useNavigate()
  const [query] = useSearchParams()
  return (
    <main className="errPage-container">
      <button
        type="button"
        className="pan-back-btn"
        onClick={() => (query.has('noGoBack') ? navigate('/') : navigate(-1))}
      >
        <ArrowLeftOutlined />
        {t('layout:error.back')}
      </button>
      <div className="forbidden-layout">
        <section>
          <h1 className="text-jumbo">{t('auth:401Error')}</h1>
          <h2>{t('layout:error.forbidden')}</h2>
          <p>{t('layout:error.forbiddenHint')}</p>
          <Link
            className="error-home-link"
            to="/"
          >
            {t('layout:error.home')}
          </Link>
        </section>
        <img
          src={image}
          width="313"
          height="428"
          alt=""
        />
      </div>
    </main>
  )
}
