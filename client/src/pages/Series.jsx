import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { Link } from "react-router"

function Series() {
    const [series, setSeries] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from("series").select("*").order("title")
            .then(({ data, error }) => {
                if (error) console.error(error)
                else setSeries(data)
            })
    }, [refresh])

    async function add(e) {
        e.preventDefault()
        const form = e.target
        const v = Object.fromEntries(new FormData(form))
        const { error } = await supabase.from("series")
            .insert({ title: v.title, author: v.author, total_books: v.total || null })
        if (error) return alert(error.message)
        form.reset()
        setRefresh((n) => n + 1)
    }

    return (
        <>
            <h1>My Series</h1>
            <form onSubmit={add}>
                <input name="title" placeholder="Series title" required />
                <input name="author" placeholder="Author" />
                <input name="total" type="number" min="1" placeholder="Number of books" />
                <button>Add series</button>
            </form>
            <ul>
                {series.map((s) => (
                    <li key={s.id}>
                        <Link to={`/series/${s.id}`}><strong>{s.title}</strong></Link> {s.author} ·  {s.total_books ?? "?"} books
                    </li>
                ))}
            </ul>
        </>
    )
}

export default Series