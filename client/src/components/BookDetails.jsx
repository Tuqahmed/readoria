import { supabase } from "../supabase";
import { toast } from "../toast";

const fields = [
    ["subtitle", "Subtitle"],
    ["publisher", "Publisher"],
    ["publication_date", "Published", "date"],
    ["isbn", "ISBN"],
    ["language", "Language"],
    ["format", "Format"],
    ["description", "Description"],
    ["content_warnings", "Content warnings"]
]

function BookDetails({ book }) {
    async function save(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        const details = Object.fromEntries(fields.map(([name]) => [name, v[name] || null]))

        const first = await supabase.from("books").update(details).eq("id", book.id)
        const second = await supabase.from("user_books")
            .update({ notes: v.notes, favorite: v.favorite === "on" })
            .eq("book_id", book.id)
        const error = first.error || second.error
        if (error) return toast(error.message, "error")
        toast("Details saved")
    }

    return (
        <form onSubmit={save}>
            <h2>More details</h2>
            {fields.map(([name, label, type = "text"]) => (
                <label key={name}>{label} <input name={name} type={type} defaultValue={book[name] ?? ""} /></label>
            ))}
            <label>My notes <textarea name="notes" defaultValue={book.user_books?.notes ?? ""} /></label>
            <button>Save details</button>
        </form>
    )
}

export default BookDetails