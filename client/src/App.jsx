import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route } from "react-router"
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
import Nav from "./components/Nav"
import Toaster from "./components/Toaster"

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
      <Nav email={session.user.email} />
      <Toaster />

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
