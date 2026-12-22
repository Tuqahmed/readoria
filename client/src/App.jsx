import { useEffect, useState } from "react"
import { supabase } from "./supabase"
import AuthForm from "./AuthForm"
import AddBook from "./AddBook"
import BookList from "./BookList"

function App() {
  const [session, setSession] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      (event, newSession) => setSession(newSession)
    )
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <main>
      <h1>Readoria</h1>
      {session ? (
        <>
          <p>Welcome, {session.user.email}</p>
          <AddBook onAdded={() => setRefresh((n) => n + 1)} />
          <BookList refresh={refresh} />
          <button onClick={() => supabase.auth.signOut()}>Log out</button>
        </>
      ) : (
        <AuthForm />
      )}
    </main>
  )
}

export default App
