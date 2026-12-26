import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react"
import { supabase } from "../supabase";
import "./Wrapped.css"

function Wrapped() {
    const [year, setYear] = useState(new Date().getFullYear())
    const [reads, setReads] = useState([])
    const [page, setPage] = useState(0)

    useEffect(() => {
        supabase.from("reading_instances")
            .select("*, books(title, cover_url, page_count, user_books(*), book_genres(genres(name)))")
            .gte("finished_on", `${year}-01-01`).lte("finished_on", `${year}-12-31`)
            .then(({ data }) => {
                setReads(data ?? [])
                setPage(0)
        })
    }, [year])

    const stars = (r) => Number(r.star_rating ?? r.books.user_books?.star_rating ?? 0)
    const spice = (r) => r.books.user_books?.spice_rating ?? -1
    const favorite = [...reads].sort((a, b) => stars(b) - stars(a))[0]
    const spiciest = [...reads].sort((a, b) => spice(b) - spice(a))[0]
    const pages = reads.reduce((n, r) => n + (r.books.page_count ?? 0), 0)

    const count = {}
    reads.forEach((r) => r.books.book_genres.forEach(({ genres }) => {
        count[genres.name] = (count[genres.name] ?? 0) + 1
    }))
    const genres = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3)

    const slides = [
        ["Your Year in Books", <div className="collage">
            {reads.map((r) => r.books.cover_url && <img key={r.id} src={r.books.cover_url} alt={r.books.title} />)}
        </div>],
        ["The Numbers", <p>{reads.length} books · {pages} pages</p>],
        ["Your Genres", genres.map(([name, n]) => <p key={name}>{name}: {n}</p>)],
        ["Your Favorite", <p>{favorite && stars(favorite) ? favorite.books.title : "No ratings yet"}</p>],
        ["The Spice Report", <p>{spiciest && spice(spiciest) >= 0 ? `Spiciest: ${spiciest.books.title} (${spice(spiciest)}/5)` : "No spice ratings yet"}</p>],
        ["Top Final Page", <p>A year between the pages.</p>]
    ]

    return (
        <>
            <select aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {[2025, 2026, 2027, 2028].map((y) => <option key={y}>{y}</option>)}
            </select>

            {reads.length === 0 ? <p>No finished books in {year} yet.</p> : (
                <section className="slide">
                    <p>{year} · {page + 1} of {slides.length}</p>
                    <h1>{slides[page][0]}</h1>
                    {slides[page][1]}
                    <div>
                        <button onClick={() => setPage(page - 1)} disabled={page === 0} aria-label="Previous"><ChevronLeft /></button>{" "}
                        <button onClick={() => setPage(page + 1)} disabled={page === slides.length - 1} aria-label="Next"><ChevronRight /></button>
                    </div>
                </section>
            )}
        </>
    )
}

export default Wrapped