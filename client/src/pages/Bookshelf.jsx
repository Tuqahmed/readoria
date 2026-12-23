import { useEffect, useState } from "react";
import { data, Link } from "react-router"
import { supabase } from "../supabase";
import "./Library.css"

function Bookshelf() {
    const [books, setBooks] = useState([])
    const [view, setView] = useState("grid")

    useEffect(() => {
        supabase.from("books")
            .select("*, user_books!inner(*)")
            .eq("user_books.status", "read")
            .order("title")
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setBooks(data)
            })
    }, [])

    const pages = books.reduce((sum, b) => sum + (b.page_count ?? 0), 0)
    const rated = books.filter((b) => b.user_books.star_rating)
    const average = rated.length
        ? (rated.reduce((sum, b) => sum + Number(b.user_books.star_rating), 0) / rated.length).toFixed(1)
        : "-"

    return (
        <>
            <h1>My Bookshelf</h1>
            <p><em>Every story you've made room for.</em></p>
            <p>{books.length} books · {pages} pages · {average} average rating</p>

            <button onClick={() => setView(view === "grid" ? "list" : "grid")}>
                {view === "grid" ? "List view" : "Grid view"}
            </button>

            <ul className={view === "grid" ? "shelf" : ""}>
                {books.map((b) => (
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