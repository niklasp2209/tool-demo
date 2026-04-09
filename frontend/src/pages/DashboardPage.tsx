import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function DashboardPage() {
  const { logout, busy, authError } = useAuth()

  return (
    <div className="shell shell-dashboard">
      <header className="header row">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Wähle, was du tun möchtest</p>
        </div>
        <div className="header-actions">
          <button type="button" className="ghost" onClick={() => logout()} disabled={busy}>
            Abmelden
          </button>
        </div>
      </header>
      {authError ? <p className="error banner-error">{authError}</p> : null}

      <section className="card dashboard-demo">
        <h2 className="panel-title">So funktioniert die Demo</h2>
        <ol className="demo-steps">
          <li>
            Unter <strong>Fragen-Kataloge</strong> Inhalte anlegen, dann{' '}
            <strong>Spielshow erstellen</strong> und einen Katalog wählen.
          </li>
          <li>
            In der Moderation Fragen starten, Timer und Buzzer nutzen; Mitspieler
            treten unter <strong>Spielshow beitreten</strong> bei.
          </li>
          <li>
            <strong>Zuschauer ohne Login:</strong> Link{' '}
            <code className="demo-code">/watch/deine-show-id</code> im Browser
            öffnen (Show-ID wie bei der Erstellung).
          </li>
        </ol>
      </section>

      <div className="dashboard-grid">
        <Link className="dashboard-tile" to="/show/create">
          <span className="dashboard-tile-kicker">Neu</span>
          <span className="dashboard-tile-title">Spielshow erstellen</span>
          <span className="dashboard-tile-desc">
            Eine Runde hosten und die Moderation übernehmen.
          </span>
        </Link>
        <Link className="dashboard-tile" to="/show/resume">
          <span className="dashboard-tile-kicker">Laufend</span>
          <span className="dashboard-tile-title">Moderation fortsetzen</span>
          <span className="dashboard-tile-desc">
            Zurück in eine bereits erstellte Show als Show Master.
          </span>
        </Link>
        <Link className="dashboard-tile" to="/show/join">
          <span className="dashboard-tile-kicker">Mitmachen</span>
          <span className="dashboard-tile-title">Spielshow beitreten</span>
          <span className="dashboard-tile-desc">
            Nur offene Shows aus der Liste – als Mitspieler.
          </span>
        </Link>
        <Link className="dashboard-tile" to="/catalogs">
          <span className="dashboard-tile-kicker">Inhalt</span>
          <span className="dashboard-tile-title">Fragen-Kataloge</span>
          <span className="dashboard-tile-desc">
            Kataloge anlegen und Fragen für Spielshows vorbereiten.
          </span>
        </Link>
      </div>
    </div>
  )
}
