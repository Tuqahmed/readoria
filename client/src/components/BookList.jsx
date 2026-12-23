import { useEffect, useState } from "react";
import { Star, Flame } from "lucide-react"
import { supabase } from "../supabase";
import { Link } from "react-router"

function BookList({ refresh }) {
    const [books, setBooks] = useState([])

    useEffect(() => {
        supabase.from("books").select("*, user_books(*)")
            .order("created_at", { ascending: false })
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setBooks(data)
            })
    }, [refresh])

    return (
        <ul className="shelf">
            {books.map((book) => (
                <li key={book.id}>
                    <Link to={`/books/${book.id}`}>
                        {book.cover_url
                            ? <img src={book.cover_url} alt={`Cover of ${book.title}`} loading="lazy" />
                            : <div className="no-cover">{book.title}</div>}
                    </Link>
                    <strong>{book.title}</strong> 
                    <p>{book.author}</p>
                    <Star size={16} aria-label="Stars" /> {book.user_books?.star_rating ?? "-"}
                    {" "}<Flame size={16} aria-label="Spice" /> {book.user_books?.spice_rating ?? "-"}
                </li>
            ))}
        </ul>
    )
}

export default BookList