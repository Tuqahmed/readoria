import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function History({ bookId }) {
    const [reads, setReads] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("reading_instances").select("*").eq("book_id", bookId)
            .order("started_on")
            .then(({ data }) => setReads(data ?? []))
    }, [bookId, refresh])

    async function run(request) {
        const { error } = await request
        if (error) alert(error.message)
        else setRefresh((n) => n + 1)
    }

    function add(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        run(supabase.from("reading_instances").insert({
            book_id: bookId,
            started_on: v.started || null,
            finished_on: v.finished || null,
            star_rating: v.stars || null
        }))
        e.target.reset()
    }

    return (
        <form onSubmit={add}>
            <h2>Reading history</h2>
            <ul>
                {reads.map((r, i) => (
                    <li key={r.id}>
                        Read {i + 1}: {r.started_on ?? "?"} to {r.finished_on ?? "?"}
                        {r.star_rating && ` · ${r.star_rating} stars`}{" "}
                        <button type="button" onClick={() => run(supabase.from("reading_instances").delete().eq("id", r.id))}>
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
            <label>Started <input name="started" type="date" /></label>
            <label>Finished <input name="finished" type="date" /></label>
            <input name="stars" type="number" min="0.5" max="5" step="0.5" placeholder="Stars for this read" />
            <button>Add read</button>
        </form>
    )
}

export default History