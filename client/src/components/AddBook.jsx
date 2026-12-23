import { useState } from "react";
import { supabase } from "../supabase";
import BookSearch from "./BookSearch";

const spiceLabels = ["No Spice", "Mild", "A Little Heat", "Moderate", "Spicy", "Very Spicy"]
const stars = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]

function AddBook({ onAdded }) {
    const [message, setMessage] = useState("")
    const [picked, setPicked] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        const form = e.target
        const values = Object.fromEntries(new FormData(form))

        let coverUrl = picked?.cover || null
        const file = values.coverFile

        if (file.size > 0) {
            const { data: { user } } = await supabase.auth.getUser()
            const path = `${user.id}/${crypto.randomUUID()}`
            const { error: uploadError } = await supabase.storage.from("covers").upload(path, file)
            if (uploadError) return setMessage(uploadError.message)
            coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl
        }

        const { data: book, error } = await supabase.from("books")
            .insert({ title: values.title, author: values.author, page_count: values.pages || null, cover_url: picked?.cover || null, ...picked?.details })
            .select().single()
        if (error) return setMessage(error.message)

        const { error: copyError } = await supabase.from("user_books").insert({
            book_id: book.id,
            star_rating: values.stars || null,
            spice_rating: values.spice || null,
            status: values.status,
            current_page: values.currentPage || null
        })
        if (copyError) {
            await supabase.from("books").delete().eq("id", book.id)
            return setMessage(copyError.message)
        }

        if (values.started || values.finished) {
            const { error: readError } = await supabase.from("reading_instances").insert({
                book_id: book.id,
                started_on: values.started || null,
                finished_on: values.finished || null
            })
            if (readError) return setMessage("Book saved, but not dates: " + readError.message)
        }

        const { data: existing } = await supabase.from("genres").select("*")
        for (const name of picked?.genres ?? []) {
            let genre = existing?.find((g) => g.name.toLowerCase() === name.toLowerCase())
            if (!genre) {
                const { data } = await supabase.from("genres").insert({ name }).select().single()
                genre = data
            }
            if (genre) {
                await supabase.from("book_genres").upsert({ book_id: book.id, genre_id: genre.id })
            }
        }

        setMessage("Book added!")
        form.reset()
        setPicked(null)
        onAdded()
    }

    return (
        <>
            <BookSearch onPick={setPicked} />
            <form key={picked?.key} onSubmit={handleSubmit}>
                <input name="title" placeholder="Title" required defaultValue={picked?.title} />
                <input name="author" placeholder="Author" defaultValue={picked?.author} />
                <select name="stars">
                    <option value="">No star rating</option>
                    {stars.map((n) => <option key={n} value={n}>{n} stars</option>)}
                </select>
                <select name="spice">
                    <option value="">Spice unrated</option>
                    {spiceLabels.map((label, i) => <option key={label} value={i}>{i}: {label}</option>)}
                </select>
                <input name="pages" type="number" min="1" placeholder="Total pages" defaultValue={picked?.pages} />
                <input name="currentPage" type="number" min="0" placeholder="Current page" />
                <select name="status">
                    <option value="want_to_read">Want to Read</option>
                    <option value="currently_reading">Currently Reading</option>
                    <option value="read">Read</option>
                    <option value="dnf">DNF</option>
                    <option value="on_hold">On Hold</option>
                </select>
                <label>Started <input name="started" type="date" /></label>
                <label>Finished <input name="finished" type="date" /></label>
                <label>My own cover <input name="coverFile" type="file" accept="image/*" /></label>
                <button>Add book</button>
                <p>{message}</p>
            </form>
        </>
    )
}

export default AddBook