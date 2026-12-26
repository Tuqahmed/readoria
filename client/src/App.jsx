import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route, NavLink } from "react-router"
import { House, Library as LibraryIcon, LogOut, Settings as SettingsIcon, BookCopy, BookMarked, Quote, Target, ListChecks, CalendarDays, NotebookPen, ChartColumn, Sparkles } from "lucide-react"
import { supabase } from "./supabase"
import AuthForm from "./components/AuthForm"
import Home from "./pages/Home"
import Library from "./pages/Library"
import Settings from "./pages/Settings"
import Book from "./pages/Book"
import Series from "./pages/Series"
import SeriesDetail from "./pages/SeriesDetail"
import Bookshelf from "./pages/Bookshelf"
import Quotes from "./pages/Quotes"
import Goals from "./pages/Goals"
import Lists from "./pages/Lists"
import Calendar from "./pages/Calendar"
import Journal from "./pages/Journal"
import JournalEntry from "./pages/JournalEntry"
import Statistics from "./pages/Statistics"
import Wrapped from "./pages/Wrapped"

function App() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      (event, newSession) => setSession(newSession)
    )
    return () => data.subscription.unsubscribe()
  }, [])

  if (!session) return <main><h1>Readoria</h1><AuthForm /></main>

  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/"><House size={18} /> Home</NavLink>
        <NavLink to="/library"><LibraryIcon size={18} /> My Library</NavLink>
        <NavLink to="/series"><BookCopy size={18} /> My Series</NavLink>
        <NavLink to="/bookshelf"><BookMarked size={18} /> My Bookshelf</NavLink>
        <NavLink to="/quotes"><Quote size={18} /> Quotes</NavLink>
        <NavLink to="/goals"><Target size={18} /> Goals</NavLink>
        <NavLink to="/lists"><ListChecks size={18} /> Reading Lists</NavLink>
        <NavLink to="/calendar"><CalendarDays size={18} /> Calendar</NavLink>
        <NavLink to="/journal"><NotebookPen size={18} /> My Journal</NavLink>
        <NavLink to="/statistics"><ChartColumn size={18} /> Statistics</NavLink>
        <NavLink to="/wrapped"><Sparkles size={18} /> Wrapped</NavLink>
        <NavLink to="/settings"><SettingsIcon size={18} /> Settings</NavLink>
        <button onClick={() => supabase.auth.signOut()}>
          <LogOut size={18} /> Log out
        </button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home email={session.user.email} />} />
          <Route path="/library" element={<Library />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/books/:id" element={<Book />} />
          <Route path="/series" element={<Series />} />
          <Route path="/series/:id" element={<SeriesDetail />} />
          <Route path="/bookshelf" element={<Bookshelf />} />
          <Route path="/quotes" element={<Quotes />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/lists" element={<Lists />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:id" element={<JournalEntry />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/wrapped" element={<Wrapped />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
