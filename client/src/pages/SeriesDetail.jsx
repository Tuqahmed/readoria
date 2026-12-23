import { useEffect, useState } from "react";
import { useParams, Link } from "react-router"
import { supabase } from "../supabase";

function SeriesDetail() {
    const { id } = useParams()
    const [series, setSeries] = useState(null)
    const [items, setItems] = useState([])
    const [library, setLibrary] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function load() {
            const s = await supabase.from("series").select("*").eq("id", id).single()
            const i = await supabase.from("series_books")
                .select("*, books(title, user_books(status))")
                .eq("series_id", id).order("position")
            const b = await supabase.from("books").select("id, title").order("title")
            setSeries(s.data)
            setItems(i.data ?? [])
            setLibrary(b.data ?? [])
        }
        load()
    }, [id, refresh])

    async function run(request) {
        const { error } = await request
        if (error) alert(error.message)
        else setRefresh((n) => n + 1)
    }

    async function add(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        run(supabase.from("series_books").upsert({
            series_id: id,
            book_id: v.book,
            position: v.position || null,
            book_type: v.type
        }))
    }

    if (!series) return <p>Loading...</p>

    const main = items.filter((i) => i.book_type === "main")
    const read = main.filter((i) => i.books.user_books?.status === "read").length
    const total = series.total_books ?? main.length

    return (
        <>
            <h1>{series.title}</h1>
            <p>{series.author}</p>
            <progress value={read} max={total || 1} />
            <p>{read} of {total} main books read</p>

            <label>Status{" "}
                <select value={series.status}
                    onChange={(e) => run(supabase.from("series").update({ status: e.target.value }).eq("id", id))}>
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="on_hold">On Hold</option>
                    <option value="caught_up">Caught Up</option>
                    <option value="completed">Completed</option>
                    <option value="abandoned">Abandoned</option>
                </select>
            </label>

            <ul>
                {items.map((i) => (
                    <li key={i.book_id}>
                        {i.position ?? "-"}. <Link to={`/books/${i.book_id}`}>{i.books.title}</Link> ({i.book_type}){" "}
                        <button onClick={() => run(supabase.from("series_books").delete().eq("series_id", id).eq("book_id", i.book_id))}>
                            Remove
                        </button>
                    </li>
                ))}
            </ul>

            <form onSubmit={add}>
                <select name="book" required>
                    <option value="">Choose a book</option>
                    {library.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
                </select>
                <input name="position" type="number" step="0.5" min="0" placeholder="Book number" />
                <select name="type">
                    {["main", "novella", "other"].map((t) => <option key={t}>{t}</option>)}
                </select>
                <button>Add or update</button>
            </form>
        </>
    )
}

export default SeriesDetail