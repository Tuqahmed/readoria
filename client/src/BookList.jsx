import { useEffect, useState } from "react";
import { Star, Flame } from "lucide-react"
import { supabase } from "./supabase";

function BookList({ refresh }) {
    const [books, setBooks] = useState([])

    useEffect(() => {
        supabase.from("books").select("*")
            .order("created_at", { ascending: false })
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setBooks(data)
            })
    }, [refresh])

    return (
        <ul>
            {books.map((book) => (
                <li key={book.id}>
                    <strong>{book.title}</strong> {book.author}
                    {" "}<Star size={16} aria-label="Stars" /> {book.star_rating ?? "-"}
                    {" "}<Flame size={16} aria-label="Spice" /> {book.spice_rating ?? "-"}
                </li>
            ))}
        </ul>
    )
}

export default BookList