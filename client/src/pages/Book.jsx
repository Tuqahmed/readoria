import { useEffect, useState } from "react";
import { useParams } from "react-router"
import { supabase } from "../supabase";
import EditBook from "../components/EditBook";
import Labels from "../components/Labels";
import BookDetails from "../components/BookDetails";
import Sessions from "../components/Sessions";
import History from "../components/History";
import Review from "../components/Review";

function Book() {
    const { id } = useParams()
    const [book, setBook] = useState(null)
    const [message, setMessage] = useState("Loading...")
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("books").select("*, user_books(*)").eq("id", id).single()
            .then(({ data, error }) => {
                if (error) setMessage("Could not load this book.")
                else setBook(data)
            })
    }, [id, refresh])

    if (!book) return <p>{message}</p>

    const copy = book.user_books
    const current = copy?.current_page ?? 0
    const percent = book.page_count
        ? Math.min(100, Math.round((current / book.page_count) * 100))
        : 0

    return (
        <>
            {book.cover_url && <img src={book.cover_url} alt={`Cover of ${book.title}`} width="180" />}
            <h1>{book.title}</h1>
            <p>{book.author}</p>
            <p>status: {copy?.status.replaceAll("_", " ")}</p>
            <p>Stars: {copy?.star_rating ?? "Unrated"} · Spice: {copy?.spice_rating ?? "Unrated"}</p>
            {book.page_count && (
                <>
                    <progress value={percent} max="100" />
                    <p>{current} of {book.page_count} pages ({percent}%)</p>
                </>
            )}
            <EditBook book={book} onSaved={() => setRefresh((n) => n + 1)} />
            <BookDetails book={book} />
            <Labels bookId={book.id} title="Genres" table="genres" joinTable="book_genres" column="genre_id" />
            <Labels bookId={book.id} title="Tags" table="tags" joinTable="book_tags" column="tag_id" />
            <Labels bookId={book.id} title="Tropes" table="tropes" joinTable="book_tropes" column="trope_id" />
            <Labels bookId={book.id} title="Collections" table="shelves" joinTable="shelf_books" column="shelf_id" />
            <Labels bookId={book.id} title="Reading Lists" table="lists" joinTable="list_books" column="list_id" />
            <Sessions bookId={book.id} onSaved={() => setRefresh((n) => n + 1)}
                total={book.page_count} current={current} />
            <History bookId={book.id} />
            <Review book={book} />
        </>
    )
}

export default Book