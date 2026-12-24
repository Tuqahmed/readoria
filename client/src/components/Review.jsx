import { useState } from "react";
import { supabase } from "../supabase";

function Review({ book }) {
    const [message, setMessage] = useState("")
    const copy = book.user_books

    async function save(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        const { error } = await supabase.from("user_books").update({
            review_title: v.title,
            review_text: v.text,
            favorite_character: v.character,
            best_parts: v.best,
            worst_parts: v.worst,
            reviewed_on: v.date || null
        }).eq("book_id", book.id)
        setMessage(error ? error.message : "Review saved!")
    }

    return (
        <form onSubmit={save}>
            <h2>My review</h2>
            <input name="title" placeholder="Review title" defaultValue={copy?.review_title ?? ""} />
            <textarea name="text" placeholder="Your review" defaultValue={copy?.review_text ?? ""} />
            <input name="character" placeholder="Favorite character" defaultValue={copy?.favorite_character ?? ""} />
            <input name="best" placeholder="Best parts" defaultValue={copy?.best_parts ?? ""} />
            <input name="worst" placeholder="Worst parts" defaultValue={copy?.worst_parts ?? ""} />
            <label>Review date <input name="date" type="date" defaultValue={copy?.reviewed_on ?? ""} /></label>
            <button>Save review</button>
            <p>{message}</p>
        </form>
    )
}

export default Review