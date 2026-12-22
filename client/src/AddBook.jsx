import { useState } from "react";
import { supabase } from "./supabase";

const spiceLabels = ["No Spice", "Mild", "A Little Heat", "Moderate", "Spicy", "Very Spicy"]
const stars = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]

function AddBook({ onAdded }) {
    const [message, setMessage] = useState("")

    async function handleSubmit(e) {
        e.preventDefault()
        const form = e.target
        const values = Object.fromEntries(new FormData(form))

        const { error } = await supabase.from("books").insert({
            title: values.title,
            author: values.author,
            star_rating: values.stars || null,
            spice_rating: values.spice || null
        })

        if (error) {
            setMessage(error.message)
        } else {
            setMessage("Book added!")
            form.reset()
            onAdded()
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input name="title" placeholder="Title" required />
            <input name="author" placeholder="Author" />
            <select name="stars">
                <option value="">No star rating</option>
                {stars.map((n) => <option key={n} value={n}>{n} stars</option>)}
            </select>
            <select name="spice">
                <option value="">Spice unrated</option>
                {spiceLabels.map((label, i) => <option key={label} value={i}>{i}: {label}</option>)}
            </select>
            <button>Add book</button>
            <p>{message}</p>
        </form>
    )
}

export default AddBook