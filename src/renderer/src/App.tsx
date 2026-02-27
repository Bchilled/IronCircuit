import { Routes, Route, Navigate } from 'react-router-dom'
import { useGameStore } from './store/gameStore'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import NewGameSetup from './components/setup/NewGameSetup'
import Dashboard from './pages/Dashboard'
import RosterPage from './pages/RosterPage'
import EventsPage from './pages/EventsPage'
import ChampionshipsPage from './pages/ChampionshipsPage'
import StorylinesPage from './pages/StorylinesPage'
import FinancePage from './pages/FinancePage'
import SocialPage from './pages/SocialPage'
import MerchPage from './pages/MerchPage'
import TalentPage from './pages/TalentPage'
import EmailPage from './pages/EmailPage'

export default function App() {
  const gameStarted = useGameStore(s => s.gameStarted)

  if (!gameStarted) {
    return <NewGameSetup />
  }

  return (
    <div className="flex flex-col h-screen bg-ic-dark text-ic-text overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-ic-bg p-6 scroll-area">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/roster" element={<RosterPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/championships" element={<ChampionshipsPage />} />
            <Route path="/storylines" element={<StorylinesPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/social" element={<SocialPage />} />
            <Route path="/merch" element={<MerchPage />} />
            <Route path="/talent" element={<TalentPage />} />
            <Route path="/email" element={<EmailPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
