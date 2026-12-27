import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Plus, BookCheck, BookOpen, Target, FileText } from "lucide-react"
import { supabase } from "../supabase"
import Modal from "../components/Modal"
import AddBook from "../components/AddBook"
import "./Home.css"

const shelves = { want_to_read: "Want to Read", currently_reading: "Currently Reading", read: "Read", dnf: "Did Not Finish" }

function Home() {
    const [data, setData] = useState(null)
    const [adding, setAdding] = useState(false)
    const [refresh, setRefresh] = useState(0)
    const year = new Date().getFullYear()

    useEffect(() => {
        async function load() {
            const start = `${year}-01-01`
            const end = `${year}-12-31`
            const results = await Promise.all([
                supabase.from("books").select("*, user_books(*)").order("created_at", { ascending: false }),
                supabase.from("reading_instances").select("id, finished_on, books(id, title)")
                    .gte("finished_on", start).lte("finished_on", end).order("finished_on", { ascending: false }),
                supabase.from("reading_sessions").select("start_page, end_page").gte("read_on", start).lte("read_on", end),
                supabase.from("goals").select("books").eq("year", year).maybeSingle(),
                supabase.from("journal_entries").select("id, title, entry_type").order("entry_date", { ascending: false }).limit(3),
                supabase.from("quotes").select("id, quote").order("created_at", { ascending: false }).limit(3)
            ])
            const [books, reads, sessions, goal, journal, quotes] = results.map((r) => r.data)
            setData({ books: books ?? [], reads: reads ?? [], sessions: sessions ?? [],
                target: goal?.books, journal: journal ?? [], quotes: quotes ?? [] })
        }
        load()
    }, [year, refresh])

    if (!data) return <p>Opening your reading corner...</p>

    const { books, reads, sessions, target, journal, quotes } = data
    const reading = books.filter((b) => b.user_books?.status === "currently_reading")
    const pages = sessions.reduce((n, s) => n + s.end_page - s.start_page, 0)
    const percent = target ? Math.min(100, Math.round((reads.length / target) * 100)) : 0

    const stats = [
        ["Finished this year", reads.length, "/statistics", BookCheck],
        ["Currently reading", reading.length, "/library?status=currently_reading", BookOpen],
        ["Goal progress", target ? `${percent}%` : "Not set", "/goals", Target],
        ["Pages logged this year", pages, "/statistics", FileText]
    ]

    return (
        <>
            <h1>Your reading corner.</h1>
            <p>{new Date().toLocaleDateString("en", { dateStyle: "full" })}</p>
            <button onClick={() => setAdding(true)}><Plus size={16} /> Add a book</button>
            <Modal title="Add a book" open={adding} onClose={() => setAdding(false)}>
                <AddBook onAdded={() => { setAdding(false); setRefresh((n) => n + 1) }} />
            </Modal>

            <div className="stats">
                {stats.map(([label, value, to, Icon]) => (
                    <Link key={label} to={to} className="card">
                        {Icon === Target
                            ? <span className="ring" style={{ "--p": percent }} />
                            : <Icon size={28} />}
                        <strong>{value}</strong>{label}
                    </Link>
                ))}
            </div>

            <h2>Currently reading</h2>
            {reading.length === 0 && <p>Year next favorite story is waiting.</p>}
            <div className="reading">
                {reading.map((b) => {
                    const current = b.user_books.current_page ?? 0
                    return (
                        <Link key={b.id} to={`/books/${b.id}`} className="card current">
                            {b.cover_url && <img src={b.cover_url} alt="" />}
                            <span>
                                <strong>{b.title}</strong><br />{b.author}<br />
                                {b.page_count && <>
                                    <progress value={current} max={b.page_count} /><br />
                                    Page {current} of {b.page_count} ({Math.min(100, Math.round((current / b.page_count) * 100))}%)<br />
                                </>}
                                <em>Continue reading</em>
                            </span>
                        </Link>
                    )
                })}
            </div>

            {target && <>
                <h2>{year} goal</h2>
                <progress value={reads.length} max={target} />
                <p>{reads.length} of {target} books · {Math.max(0, target - reads.length)} to go</p>
            </>}

            <h2>Your shelves</h2>
            <div className="stats">
                {Object.entries(shelves).map(([status, name]) => {
                    const list = books.filter((b) => b.user_books?.status === status)
                    return (
                        <Link key={status} to={`/library?status=${status}`} className="card">
                            <strong>{list.length}</strong>{name}
                            <span className="covers">{list.slice(0, 3).map((b) => b.cover_url && <img key={b.id} src={b.cover_url} alt="" />)}</span>
                        </Link>
                    )
                })}
            </div>

            <h2>Recent activity</h2>
            <ul>
                {books.slice(0, 3).map((b) => <li key={b.id}>Added <Link to={`/books/${b.id}`}>{b.title}</Link></li>)}
                {reads.slice(0, 3).map((r) => <li key={r.id}>Finished <Link to={`/books/${r.books.id}`}>{r.books.title}</Link></li>)}
                {journal.map((j) => <li key={j.id}>Journal: <Link to={`/journal/${j.id}`}>{j.title || j.entry_type}</Link></li>)}
                {quotes.map((q) => <li key={q.id}>Quote: <Link to={"/quotes"}>{q.quote.slice(0, 60)}</Link></li>)}
            </ul>
        </>
    )
}

export default Home