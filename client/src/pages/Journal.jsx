import { useEffect, useState } from "react";
import { Pin, Trash2 } from "lucide-react"
import { supabase } from "../supabase";
import { Link } from "react-router"

const types = ["daily", "monthly reflection", "reading update", "memory", "annual reflection"]

function Journal() {
    const [entries, setEntries] = useState([])
    const [books, setBooks] = useState([])
    const [query, setQuery] = useState("")
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("journal_entries").select("*, books(title)")
            .order("pinned", { ascending: false })
            .order("entry_date", { ascending: false })
            .then(({ data }) => setEntries(data ?? []))
        supabase.from("books").select("id, title").order("title")
            .then(({ data }) => setBooks(data ?? []))
    }, [refresh])

    async function run(request) {
        const { error } = await request
        if (error) alert(error.message)
        else setRefresh((n) => n + 1)
        return !error
    }

    async function add(e) {
        e.preventDefault()
        const form = e.target
        const v = Object.fromEntries(new FormData(form))
        const saved = await run(supabase.from("journal_entries").insert({
            entry_type: v.type,
            title: v.title,
            content: v.content,
            mood: v.mood,
            book_id: v.book || null,
            entry_date: v.date || undefined
        }))
    }

    const shown = entries.filter((x) =>
        `${x.title} ${x.content} ${x.entry_type} ${x.books?.title ?? ""}`.toLowerCase().includes(query.toLowerCase()))

    return (
        <>
            <h1>My Journal</h1>
            <form onSubmit={add}>
                <select name="type">{types.map((t) => <option key={t}>{t}</option>)}</select>
                <input name="date" type="date" aria-label="Date" />
                <input name="title" placeholder="Title" />
                <textarea name="content" rows="8" placeholder="Write your thoughts..." required />
                <input name="mood" placeholder="Mood" />
                <select name="book">
                    <option value="">No book</option>
                    {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
                </select>
                <button>Save entry</button>
            </form>

            <input placeholder="Search entries" value={query} onChange={(e) => setQuery(e.target.value)} />

            {shown.map((x) => (
                <article key={x.id}>
                    <h2>{x.title || x.entry_type}</h2>
                    <p>{x.entry_date} {x.mood && `· ${x.mood}`} {x.books && `· ${x.books.title}`}</p>
                    <p>{new DOMParser().parseFromString(x.content.replaceAll("</", " </"), "text/html").body.textContent.slice(0, 200)}</p>
                    <Link to={`/journal/${x.id}`}>Edit</Link>{" "}
                    <button onClick={() => run(supabase.from("journal_entries").update({ pinned: !x.pinned }).eq("id", x.id))}>
                        <Pin size={16} /> {x.pinned ? "Unpin" : "Pin"}
                    </button>{" "}
                    <button onClick={() => window.confirm("Delete this entry?") && run(supabase.from("journal_entries").delete().eq("id", x.id))}>
                        <Trash2 size={16} /> Delete
                    </button>
                </article>
            ))}
        </>
    )
}

export default Journal