import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router"
import { Star, Flame } from "lucide-react"
import { supabase } from "../supabase";

function BookList({ refresh }) {
    const [books, setBooks] = useState([])
    const [query, setQuery] = useState("")
    const [params] = useSearchParams()
    const [status, setStatus] = useState(params.get("status") ?? "")
    const [sort, setSort] = useState("added")

    useEffect(() => {
        supabase.from("books")
            .select("*, user_books(*), book_tags(tags(name)), book_tropes(tropes(name))")
            .order("created_at", { ascending: false })
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setBooks(data)
            })
    }, [refresh])

    const shown = books.filter((book) => {
        const text = [
            book.title,
            book.author,
            ...book.book_tags.map((t) => t.tags.name),
            ...book.book_tropes.map((t) => t.tropes.name)
        ].join(" ").toLowerCase()

        return text.includes(query.toLowerCase()) &&
            (!status || book.user_books?.status === status)
    })

    if (sort === "title") shown.sort((a, b) => a.title.localeCompare(b.title))
    if (sort === "stars") shown.sort((a, b) => (b.user_books?.star_rating ?? -1) - (a.user_books?.star_rating ?? -1))
    if (sort === "spice") shown.sort((a, b) => (b.user_books?.spice_rating ?? -1) - (a.user_books?.spice_rating ?? -1))

    return (
        <>
            <div className="filters">
                <input placeholder="Search title, author, tag, trope" value={query} onChange={(e) => setQuery(e.target.value)} />
                <select aria-label="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    <option value="want_to_read">Want to Read</option>
                    <option value="currently_reading">Currently Reading</option>
                    <option value="read">Read</option>
                    <option value="dnf">DNF</option>
                    <option value="on_hold">On Hold</option>
                </select>
                <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="added">Recently added</option>
                    <option value="title">Title</option>
                    <option value="stars">Stars</option>
                    <option value="spice">Spice</option>
                </select>
            </div>
            {shown.length === 0 && <p>No books found.</p>}
            <ul className="shelf">
                {shown.map((book) => (
                    <li key={book.id}>
                        <Link to={`/books/${book.id}`}>
                            {book.cover_url
                                ? <img src={book.cover_url} alt={`Cover of ${book.title}`} loading="lazy" />
                                : <div className="no-cover">{book.title}</div>}
                            <strong>{book.title}</strong> 
                        </Link>
                        <p>{book.author}</p>
                        <Star size={16} aria-label="Stars" /> {book.user_books?.star_rating ?? "-"}
                        {" "}<Flame size={16} aria-label="Spice" /> {book.user_books?.spice_rating ?? "-"}
                    </li>
                ))}
            </ul>
        </>
    )
}

export default BookList