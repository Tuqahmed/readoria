import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function Challenges() {
    const [list, setList] = useState([])
    const [reads, setReads] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("challenges").select("*").order("year")
            .then(({ data }) => setList(data ?? []))
        supabase.from("reading_instances").select("finished_on, books(book_genres(genres(name)))")
            .not("finished_on", "is", null)
            .then(({ data }) => setReads(data ?? []))
    }, [refresh])

    async function add(e) {
        e.preventDefault()
        const form = e.target
        const v = Object.fromEntries(new FormData(form))
        const { error } = await supabase.from("challenges")
            .insert({ name: v.name, target: v.target, genre: v.genre.trim() || null, year: v.year })
        if (error) return alert(error.message)
        form.reset()
        setRefresh((n) => n + 1)
    }

    async function remove(id) {
        await supabase.from("challenges").delete().eq("id", id)
        setRefresh((n) => n + 1)
    }

    const progress = (c) => reads.filter((r) =>
        r.finished_on.startsWith(String(c.year)) &&
        (!c.genre || r.books.book_genres.some((g) => g.genres.name.toLowerCase() === c.genre.toLowerCase()))
    ).length

    return (
        <section>
            <h2>Challenges</h2>
            {list.map((c) => (
                <div key={c.id}>
                    <p>{c.name} ({c.year}): {progress(c)} of {c.target}</p>
                    <progress value={progress(c)} max={c.target} />{" "}
                    <button onClick={() => remove(c.id)}>Delete</button>
                </div>
            ))}
            <form onSubmit={add}>
                <input name="name" placeholder="Challenge name" required />
                <input name="target" type="number" min="1" placeholder="Number of books" required />
                <input name="genre" placeholder="Genre (optional)" />
                <input name="year" type="number" defaultValue={new Date().getFullYear()} required />
                <button>Add challenge</button>
            </form>
        </section>
    )
}

export default Challenges