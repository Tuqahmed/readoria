import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function Sessions({ bookId, onSaved, total, current }) {
    const [sessions, setSessions] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("reading_sessions").select("*").eq("book_id", bookId)
            .order("read_on", { ascending: false })
            .then(({ data }) => setSessions(data ?? []))
    }, [bookId, refresh])

    async function add(e) {
        e.preventDefault()
        const form = e.target
        const v = Object.fromEntries(new FormData(form))
        const { error } = await supabase.from("reading_sessions").insert({
            book_id: bookId,
            read_on: v.date || undefined,
            start_page: v.start,
            end_page: v.end,
            minutes: v.minutes || null,
            notes: v.notes
        })
        if (error) return alert(error.message)
        await supabase.from("user_books").update({ current_page: v.end }).eq("book_id", bookId)
        form.reset()
        setRefresh((n) => n + 1)
        onSaved()
    }

    async function remove(id) {
        await supabase.from("reading_sessions").delete().eq("id", id)
        setRefresh((n) => n + 1)
    }

    const pagesOf = (list) => list.reduce((sum, s) => sum + s.end_page - s.start_page, 0)

    const timed = sessions.filter((s) => s.minutes)
    const minutes = timed.reduce((sum, s) => sum + s.minutes, 0)
    const speed = minutes ? Math.round((pagesOf(timed) / minutes) * 60) : null

    const first = sessions.at(-1)?.read_on
    const days = first ? Math.max(1, Math.floor((Date.now() - new Date(first)) / 86400000) + 1) : 0
    const perDay = days ? pagesOf(sessions) / days : 0

    let finish = null
    if (total && current < total && perDay > 0) {
        const date = new Date()
        date.setDate(date.getDate() + Math.ceil((total - current) / perDay))
        finish = date.toLocaleDateString()
    }

    return (
        <form onSubmit={add}>
            <h2>Reading sessions</h2>
            {speed !== null && <p>Speed: {speed} pages per hour</p>}
            {finish && <p>Estimated finish: {finish}</p>}
            <input name="date" type="date" aria-label="Date" />
            <input name="start" type="number" min="0" placeholder="Start page" required />
            <input name="end" type="number" min="0" placeholder="End page" required />
            <input name="minutes" type="number" min="1" placeholder="Minutes (optional)" />
            <input name="notes" placeholder="Notes (optional)" />
            <button>Log session</button>
            <ul>
                {sessions.map((s) => (
                    <li key={s.id}>
                        {s.read_on}: {s.end_page - s.start_page} pages{" "}
                        <button type="button" onClick={() => remove(s.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </form>
    )
}

export default Sessions