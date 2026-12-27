import { useEffect, useState } from "react";
import { useParams, Link } from "react-router"
import { Pencil, BookOpen, Star, Flame } from "lucide-react"
import { supabase } from "../supabase";
import Modal from "../components/Modal";
import EditBook from "../components/EditBook";
import BookDetails from "../components/BookDetails";
import Labels from "../components/Labels";
import Sessions from "../components/Sessions";
import History from "../components/History";
import Review from "../components/Review";
import "./Book.css"

const labels = [
    ["Genres", "genres", "book_genres", "genre_id"],
    ["Tags", "tags", "book_tags", "tag_id"],
    ["Tropes", "tropes", "book_tropes", "trope_id"],
    ["Collections", "shelves", "shelf_books", "shelf_id"],
    ["Reading Lists", "lists", "list_books", "list_id"]
]

function Book() {
    const { id } = useParams()
    const [book, setBook] = useState(null)
    const [modal, setModal] = useState("")
    const [refresh, setRefresh] = useState(0)
    const reload = () => setRefresh((n) => n + 1)
    const close = () => { setModal(""); reload() }

    useEffect(() => {
        supabase.from("books")
            .select("*, user_books(*), book_genres(genres(name)), book_tags(tags(name)), book_tropes(tropes(name)), series_books(position, series(id, title)), journal_entries(id, title, entry_type, entry_date), quotes(id, quote, page)")
            .eq("id", id).single()
            .then(({ data }) => setBook(data ?? false))
    }, [id, refresh])

    if (book === null) return <p>Loading...</p>
    if (!book) return <p>Could not load this book. <Link to="/library">Back to library</Link></p>

    const copy = book.user_books
    const current = copy?.current_page ?? 0
    const chips = [
        ...book.book_genres.map((x) => x.genres.name),
        ...book.book_tags.map((x) => x.tags.name),
        ...book.book_tropes.map((x) => x.tropes.name)
    ]

    return (
        <>
            <div className="hero">
                {book.cover_url && <img src={book.cover_url} alt={`Cover of ${book.title}`} /> }
                <div>
                    <h1>{book.title}</h1>
                    <p>{book.author}</p>
                    <p className="eyebrow">{copy?.status.replaceAll("-", " ")}</p>
                    <p>
                        <Star size={16} aria-label="Stars" /> {copy?.star_rating ?? "Unrated"}{" "}
                        <Flame size={16} aria-label="Spice" /> {copy?.spice_rating ?? "Unrated"}
                    </p>
                    {book.series_books.map((x) => (
                        <p key={x.series.id}>Book {x.position ?? "?"} of <Link to={`/series/${x.series.id}`}>{x.series.title}</Link></p>
                    ))}
                    <p>{[book.publisher, book.publication_date, book.page_count && `${book.page_count} pages`].filter(Boolean).join(" · ")}</p>
                    <div className="chips">{chips.map((c, i) => <span key={i}>{c}</span>)}</div>
                    <button onClick={() => setModal("progress")}><BookOpen size={16} /> Update progress</button>{" "}
                    <button className="secondary" onClick={() => setModal("edit")}><Pencil size={16} /> Edit</button>
                </div>
            </div>

            <h2>Reading progress</h2>
            {book.page_count ? <>
                <progress value={current} max={book.page_count} />
                <p>Page {current} of {book.page_count}</p>
            </> : <p>Add a page count to track progress.</p>}
            
            <h2>Personal notes</h2>
            <p>{copy?.notes || "No notes yet."}</p>
            
            <Review book={book} />
            
            <h2>Journal entries</h2>
            {book.journal_entries.length === 0 && <p>Nothing written about this one yet.</p>}
            {book.journal_entries.map((j) => <p key={j.id}><Link to={`/journal/${j.id}`}>{j.title || j.entry_type}</Link> · {j.entry_date}</p>)}

            <h2>Saved quotes</h2>
            {book.quotes.length === 0 && <p>Nothing written about this one yet.</p>}
            {book.quotes.map((q) => <blockquote key={q.id} className="quote">{q.quote}</blockquote>)}

            <History bookId={book.id} />

            <Modal title="Update progress" open={modal === "progress"} onClose={close}>
                <Sessions bookId={book.id} onSaved={reload} total={book.page_count} current={current} />
            </Modal>
            <Modal title="Edit book" open={modal === "edit"} onClose={close}>
                <EditBook book={book} onSaved={reload} />
                <BookDetails book={book} />
                {labels.map(([title, table, joinTable, column]) => (
                    <Labels key={table} bookId={book.id} title={title} table={table} joinTable={joinTable} column={column} />
                ))}
            </Modal>
        </>
    )
}

export default Book