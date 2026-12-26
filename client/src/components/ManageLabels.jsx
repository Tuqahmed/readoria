import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react"
import { supabase } from "../supabase";

const kinds = {
    tags: "Tags",
    tropes: "Tropes",
    genres: "Genres",
    shelves: "Collections",
    lists: "Reading Lists"
}

function ManageLabels() {
    const [table, setTable] = useState("tags")
    const [items, setItems] = useState([])
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        supabase.from(table).select("*").order("name")
            .then(({ data }) => setItems(data ?? []))
    }, [table, refresh])

    async function run(request) {
        const { error } = await request
        if (error) alert(error.code === "23505" ? "That name already exists." : error.message)
        else setRefresh((n) => n + 1)
    }

    async function rename(item) {
        const name = window.prompt("New name", item.name)?.trim()
        if (name) run(supabase.from(table).update({ name }).eq("id", item.id))
    }

    function remove(item) {
        if (window.confirm(`Delete "${item.name}" from all books?`))
            run(supabase.from(table).delete().eq("id", item.id))
    }

    return (
        <section>
            <h2>Manage labels</h2>
            <select aria-label="Label type" value={table} onChange={(e) => setTable(e.target.value)}>
                {Object.entries(kinds).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
            <ul>
                {items.map((item) => (
                    <li key={item.id}>
                        {item.name}{" "}
                        <button onClick={() => rename(item)} aria-label={`Rename ${item.name}`}><Pencil size={14} /></button>{" "}
                        <button onClick={() => remove(item)} aria-label={`Delete ${item.name}`}><Trash2 size={14} /></button>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default ManageLabels