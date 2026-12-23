import { useEffect, useState } from "react";
import { data, Link } from "react-router"
import { supabase } from "../supabase";
import "./Library.css"

function Bookshelf() {
    const [books, setBooks] = useState([])
    const [view, setView] = useState("grid")
    const [shelves, setShelves] = useState([])
    const [selected, setSelected] = useState("")

    useEffect(() => {
        supabase.from("books")
            .select("*, user_books!inner(*), shelf_books(shelf_id)")
            .eq("user_books.status", "read")
            .order("title")
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setBooks(data)
            })
        supabase.from("shelves").select("*").order("name")
            .then(({ data }) => setShelves(data ?? []))
    }, [])

    const pages = books.reduce((sum, b) => sum + (b.page_count ?? 0), 0)
    const rated = books.filter((b) => b.user_books.star_rating)
    const average = rated.length
        ? (rated.reduce((sum, b) => sum + Number(b.user_books.star_rating), 0) / rated.length).toFixed(1)
        : "-"

    const shown = books.filter((b) => {
        if (!selected) return true
        if (selected === "five") return Number(b.user_books.star_rating) === 5
        return b.shelf_books.some((s) => s.shelf_id === selected)
    })

    return (
        <>
            <h1>My Bookshelf</h1>
            <p><em>Every story you've made room for.</em></p>
            <p>{books.length} books · {pages} pages · {average} average rating</p>

            <select aria-label="Collection" value={selected} onChange={(e) => setSelected(e.target.value)}>
                <option value="">All Books</option>
                <option value="five">Five-Star Reads</option>
                {shelves.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>

            <button onClick={() => setView(view === "grid" ? "list" : "grid")}>
                {view === "grid" ? "List view" : "Grid view"}
            </button>

            <ul className={view === "grid" ? "shelf" : ""}>
                {shown.map((b) => (
                    <li key={b.id}>
                        <Link to={`/books/${b.id}`}>
                            {view === "grid" && (b.cover_url
                                ? <img src={b.cover_url} alt={`Cover of ${b.title}`} loading="lazy" />
                                : <div className="no-cover">{b.title}</div>)}
                            <strong>{b.title}</strong>
                        </Link>{" "}
                        {b.author}
                    </li>
                ))}
            </ul>
        </>
    )
}

export default Bookshelf