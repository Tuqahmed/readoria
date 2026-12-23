import { useEffect, useState } from "react";
import { X } from "lucide-react"
import { supabase } from "../supabase";

function Labels({ bookId, title, table, joinTable, column }) {
    const [all, setAll] = useState([])
    const [linked, setLinked] = useState([])
    const [name, setName] = useState("")
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function load() {
            const { data: labels } = await supabase.from(table).select("*").order("name")
            const { data: links } = await supabase.from(joinTable).select(column).eq("book_id", bookId)
            setAll(labels ?? [])
            setLinked(links?.map((l) => l[column]) ?? [])
        }
        load()
    }, [bookId, table, joinTable, column, refresh])

    async function add(e) {
        e.preventDefault()
        const clean = name.trim()
        if (!clean) return
        let label = all.find((l) => l.name.toLowerCase() === clean.toLowerCase())
        if (!label) {
            const { data, error } = await supabase.from(table).insert({ name: clean }).select().single()
            if (error) return alert(error.message)
            label = data
        }
        const { error } = await supabase.from(joinTable).upsert({ book_id: bookId, [column]: label.id })
        if (error) return alert(error.message)
        setName("")
        setRefresh((n) => n + 1)
    }

    async function remove(id) {
        await supabase.from(joinTable).delete().eq("book_id", bookId).eq(column, id)
        setRefresh((n) => n + 1)
    }

    return (
        <form onSubmit={add}>
            <h2>{title}</h2>
            <div>
                {all.filter((l) => linked.includes(l.id)).map((l) => (
                    <button type="button" key={l.id} onClick={() => remove(l.id)} aria-label={`Remove ${l.name}`}>
                        {l.name} <X size={14} />
                    </button>
                ))}
            </div>
            <input list={table} value={name} onChange={(e) => setName(e.target.value)} placeholder={`Add to ${title}`} />
            <datalist id={table}>
                {all.map((l) => <option key={l.id} value={l.name} />)}
            </datalist>
            <button>Add</button>
        </form>
    )
}

export default Labels