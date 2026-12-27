import { useNavigate } from "react-router"
import { supabase } from "../supabase";
import { toast } from "../toast";

const statuses = ["want_to_read", "currently_reading", "read", "dnf", "on_hold"]

function EditBook({ book, onSaved }) {
    const navigate = useNavigate()
    const copy = book.user_books

    async function save(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))

        let coverUrl = book.coverUrl

        if (v.coverFile?.size > 0) {
            const { data: { user } } = await supabase.auth.getUser()
            const path = `${user.id}/${crypto.randomUUID()}`
            const { error: uploadError } = await supabase.storage.from("covers").upload(path, v.coverFile)
            if (uploadError) return toast(uploadError.message, "error")
            coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl
        }

        const { error } = await supabase.from("books")
            .update({ title: v.title, author: v.author, page_count: v.pages || null, cover_url: coverUrl })
            .eq("id", book.id)
        if (error) return toast(error.message, "error")

        const { error: copyError } = await supabase.from("user_books")
            .update({
                status: v.status,
                current_page: v.currentPage || null,
                star_rating: v.stars || null,
                spice_rating: v.spice || null,
            })
            .eq("book_id", book.id)
        if (copyError) return toast(copyError.message, "error")
        
        e.target.coverFile.value = ""
        toast("Changes saved")
        onSaved()
    }

    async function remove(e) {
        if (!window.confirm(`Delete "${book.title}"?`)) return
        const { error } = await supabase.from("books").delete().eq("id", book.id)
        if (error) toast(error.message, "error")
        else {
            toast("Book deleted")
            navigate("/library")
        }
    }

    return (
        <form onSubmit={save}>
            <label>Title <input name="title" defaultValue={book.title} required /></label>
            <label>Author <input name="author" defaultValue={book.author ?? ""} /></label>
            <label>Total Pages <input name="pages" type="number" min="1" defaultValue={book.page_count ?? ""} /></label>
            <label>Current page <input name="currentPage" type="number" min="0" max={book.page_count ?? undefined} defaultValue={copy?.current_page ?? ""} /></label>
            <label>Status <select name="status" defaultValue={copy?.status}>
                {statuses.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
            </select></label>
            <label>Stars (0.5-5) <input name="stars" type="number" min="0.5" max="5" step="0.5" defaultValue={copy?.star_rating ?? ""} /></label>
            <label>Spice (0-5) <input name="spice" type="number" min="0" max="5" defaultValue={copy?.spice_rating ?? ""} /></label>
            <label>New cover <input name="coverFile" type="file" accept="image/*" /></label>
            <button>Save changes</button>
            <button className="danger" type="button" onClick={remove}>Delete book</button>
        </form>
    )
}

export default EditBook