import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function Quotes() {
    const [quotes, setQuotes] = useState([])
    const [books, setBooks] = useState([])
    const [query, setQuery] = useState("")
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("quotes").select("*, books(title, author)")
            .order("created_at", { ascending: false })
            .then(({ data }) => setQuotes(data ?? []))
        supabase.from("books").select("id, title").order("title")
            .then(({ data }) => setBooks(data ?? []))
    }, [refresh])

    async function add(e) {
        e.preventDefault()
        const form = e.target
        const v = Object.fromEntries(new FormData(form))
        const { error } = await supabase.from("quotes")
            .insert({ book_id: v.book, quote: v.quote, page: v.page || null, notes: v.notes })
        if (error) return alert(error.message)
        form.reset()
        setRefresh((n) => n + 1)
    }

    async function remove(id) {
        if (!window.confirm("Delete this quote?")) return
        await supabase.from("quotes").delete().eq("id", id)
        setRefresh((n) => n + 1)
    }

    const shown = quotes.filter((q) =>
        `${q.quote} ${q.books.title} ${q.books.author}`.toLowerCase().includes(query.toLowerCase()))

    return (
        <>
            <h1>Favorite Quotes</h1>
            <form onSubmit={add}>
                <select name="book" required>
                    <option value="">Choose a book</option>
                    {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
                </select>
                <textarea name="quote" rows="4" placeholder="The quote" required />
                <input name="page" type="number" min="1" placeholder="Page" />
                <input name="notes" placeholder="My notes" />
                <button>Save quote</button>
            </form>
            <input placeholder="Search quotes" value={query} onChange={(e) => setQuery(e.target.value)} />
            {shown.map((q) => (
                <blockquote key={q.id}>
                    <p className="quote">{q.quote}</p>
                    <p>{q.books.title}, {q.books.author}{q.page && `, p. ${q.page}`}</p>
                    {q.notes && <p>{q.notes}</p>}
                    <button onClick={() => remove(q.id)}>Delete</button>
                </blockquote>
            ))}
        </>
    )
}

export default Quotes