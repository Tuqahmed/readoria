import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router"
import { Star, SlidersHorizontal, LayoutGrid, List } from "lucide-react"
import { supabase } from "../supabase";
import { toast } from "../toast";

const statuses = { want_to_read: "Want to Read", currently_reading: "Currently Reading", read: "Read", dnf: "DNF", on_hold: "On Hold" }
const sorts = {
    added: () => 0,
    title: (a, b) => a.title.localeCompare(b.title),
    author: (a, b) => (a.author ?? "").localeCompare(b.author ?? ""),
    rating: (a, b) => (b.user_books?.star_rating ?? 0) - (a.user_books?.star_rating ?? 0)
}

function BookList({ refresh }) {
    const [params] = useSearchParams()
    const [books, setBooks] = useState([])
    const [query, setQuery] = useState("")
    const [filters, setFilters] = useState({ status: params.get("status") ?? "", genre: "", tag: "", trope: "", stars: "" })
    const [sort, setSort] = useState("added")
    const [view, setView] = useState("grid")
    const [showFilters, setShowFilters] = useState(false)
    const [changed, setChanged] = useState(0)

    useEffect(() => {
        supabase.from("books")
            .select("*, user_books(*), book_genres(genres(name)), book_tags(tags(name)), book_tropes(tropes(name))")
            .order("created_at", { ascending: false })
            .then(({ data, error }) => {
                if (error) toast(error.message, "error")
                setBooks(data ?? [])
            })
    }, [refresh, changed])

    if (!books) return <div className="shelf">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton" />)}</div>

    const names = (b) => ({
        genre: b.book_genres.map((x) => x.genres.name),
        tag: b.book_tags.map((x) => x.tags.name),
        trope: b.book_tropes.map((x) => x.tropes.name)
    })

    const shown = books.filter((b) => {
        const n = names(b)
        return `${b.title} ${b.author}`.toLowerCase().includes(query.toLowerCase()) &&
            (!filters.status || b.user_books?.status === filters.status) &&
            (!filters.stars || (b.user_books?.star_rating ?? 0) >= Number(filters.stars)) &&
            ["genre", "tag", "trope"].every((k) => !filters[k] || n[k].includes(filters[k]))
    }).sort(sorts[sort])

    async function setStatus(id, status) {
        const { error } = await supabase.from("user_books").update({ status }).eq("book_id", id)
        if (error) return toast(error.message, "error")
        toast("Status updated")
        setChanged((n) => n + 1)
    }

    const select = (key, label, options) => (
        <select aria-label={label} value={filters[key]} onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}>
            <option value="">{label}</option>
            {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
    )
    const found = (k) => [...new Set(books.flatMap((b) => names(b)[k]))].sort().map((x) => [x, x])

    return (
        <>
            <p>{books.length} {books.length === 1 ? "book" : "books"} · {Object.entries(statuses).map(([k, name]) =>
                `${name} ${books.filter((b) => b.user_books?.status === k).length}`).join(" · ")}</p>

            <div className="filters">
                <input placeholder="Search title or author" value={query} onChange={(e) => setQuery(e.target.value)} />
                <button className="secondary" onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={16} /> Filters</button>
                <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="added">Recently added</option>
                    <option value="title">Title</option>
                    <option value="author">Author</option>
                    <option value="rating">Rating</option>
                </select>
                <button className="secondary" aria-label="Change view" onClick={() => setView(view === "grid" ? "list" : "grid")}>
                    {view === "grid" ? <List size={16} /> : <LayoutGrid size={16} />}
                </button>
            </div>

            {showFilters && <div className="filters">
                {select("status", "Any status", Object.entries(statuses))}
                {select("genre", "Any genre", found("genre"))}
                {select("tag", "Any tag", found("tag"))}
                {select("trope", "Any trope", found("trope"))}
                {select("stars", "Any rating", [["3", "3+ stars"], ["4", "4+ stars"], ["5", "5 stars"]])}
            </div>}

            {books.length === 0 && <p><em>Your next favorite story starts here. Add your first book above.</em></p>}
            {books.length > 0 && shown.length === 0 && <p>No books match your search.</p>}

            <ul className={view === "grid" ? "shelf" : "rows"}>
                {shown.map((b) => (
                    <li key={b.id}>
                        <Link to={`/books/${b.id}`}>
                            {b.cover_url ? <img src={b.cover_url} alt={`Cover of ${b.title}`} loading="lazy" />
                                : <div className="no-cover">{b.title}</div>} 
                        </Link>
                        <div>
                            <Link to={`/books/${b.id}`}><strong>{b.title}</strong></Link>
                            <p>{b.author}</p>
                            {b.user_books?.star_rating && <p><Star size={14} /> {b.user_books.star_rating}</p>}
                            {b.user_books?.status === "currently_reading" && b.page_count &&
                                <progress value={b.user_books.current_page ?? 0} max={b.page_count} />}
                            <select aria-label={`Status of ${b.title}`} value={b.user_books?.status ?? ""} onChange={(e) => setStatus(b.id, e.target.value)}>
                                {Object.entries(statuses).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
                            </select>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    )
}

export default BookList