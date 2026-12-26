import { useState } from "react";
import { Download } from "lucide-react"
import { supabase } from "../supabase";

const tables = ["books", "user_books", "reading_instances", "reading_sessions", "tags", "book_tags",
    "tropes", "book_tropes", "genres", "book_genres", "shelves", "shelf_books", "lists", "list_books",
    "series", "series_books", "quotes", "goals", "journal_entries", "monthly_goals", "challenges"]

async function getAll(table) {
    const rows = []
    for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from(table).select("*").range(from, from + 999)
        if (error) throw error
        rows.push(...data)
        if (data.length < 1000) return rows
    }
}

function download(name, text) {
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([text]))
    link.download = name
    link.click()
    URL.revokeObjectURL(link.href)
}

const cell = (value) => {
    let text = String(value ?? "")
    if (/^[=+\-@]/.test(text)) text = "'" + text
    return `"${text.replaceAll('"', '""')}"`
}

function Export() {
    const [message, setMessage] = useState("")

    async function run(job) {
        setMessage("Preparing...")
        try {
            await job()
            setMessage("Export completed.")
        } catch {
            setMessage("Export failed. Try again.")
        }
    }

    const backup = () => run(async () => {
        const result = {}
        for (const table of tables) result[table] = await getAll(table)
        download("readoria-backup.json", JSON.stringify(result, null, 2))
    })

    const csv = () => run(async () => {
        const books = await getAll("books")
        const columns = ["title", "author", "isbn", "publisher", "page_count"]
        const lines = books.map((b) => columns.map((c) => cell(b[c])).join(","))
        download("readoria-library.csv", [columns.join(","), ...lines].join("\n"))
    })

    const restore = (e) => {
        const file = e.target.files[0]
        if (!file || !window.confirm("Restore this backup? Matching records will be overwritten.")) return
        run(async () => {
            const data = JSON.parse(await file.text())
            const { data: { user } } = await supabase.auth.getUser()
            for (const table of tables) {
                const rows = (data[table] ?? []).map((row) => ({ ...row, user_id: user.id }))
                if (rows.length === 0) continue
                const { error } = await supabase.from(table).upsert(rows)
                if (error) throw error
            }
        })
    }

    return (
        <section>
            <h2>Export</h2>
            <button onClick={backup}><Download size={16} /> Full backup (JSON)</button>
            <button onClick={csv}><Download size={16} /> Library (CSV)</button>
            <label>Restore backup <input type="file" accept=".json" onChange={restore} /></label>
            <p>{message}</p>
        </section>
    )
}

export default Export