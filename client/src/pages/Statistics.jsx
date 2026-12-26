import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { supabase } from "../supabase";
import Achievements from "../components/Achievements";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const average = (list) => {
    const values = list.filter((v) => v != null).map(Number)
    return values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : "-"
}

const top = (list) => {
    const count = {}
    list.filter(Boolean).forEach((x) => (count[x] = (count[x] ?? 0) + 1))
    return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-"
}

function Statistics() {
    const [year, setYear] = useState(new Date().getFullYear())
    const [reads, setReads] = useState([])
    const [sessions, setSessions] = useState([])

    useEffect(() => {
        const from = `${year}-01-01`
        const to = `${year}-12-31`
        supabase.from("reading_instances")
            .select("*, books(title, author, page_count, user_books(*), book_genres(genres(name)))")
            .gte("finished_on", from).lte("finished_on", to)
            .then(({ data }) => setReads(data ?? []))
        supabase.from("reading_sessions").select("*").gte("read_on", from).lte("read_on", to)
            .then(({ data }) => setSessions(data ?? []))
    }, [year])

    const monthly = months.map((month, i) => ({
        month,
        books: reads.filter((r) => Number(r.finished_on.slice(5, 7)) === i + 1).length,
        pages: sessions.filter((s) => Number(s.read_on.slice(5, 7)) === i + 1)
            .reduce((n, s) => n + s.end_page - s.start_page, 0)
    }))

    const sized = reads.map((r) => r.books).filter((b) => b.page_count)
        .sort((a, b) => a.page_count - b.page_count)

    const stats = [
        ["Books finished", reads.length],
        ["Pages read", monthly.reduce((n, m) => n + m.pages, 0)],
        ["Average stars", average(reads.map((r) => r.star_rating ?? r.books.user_books?.star_rating))],
        ["Average spice", average(reads.map((r) => r.books.user_books?.spice_rating))],
        ["Top author", top(reads.map((r) => r.books.author))],
        ["Top genre", top(reads.flatMap((r) => r.books.book_genres.map((g) => g.genres.name)))],
        ["Shortest book", sized[0]?.title ?? "-"],
        ["Longest book", sized.at(-1)?.title ?? "-"]
    ]

    return (
        <>
            <h1>Statistics</h1>
            <select aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {[2025, 2026, 2027, 2028].map((y) => <option key={y}>{y}</option>)}
            </select>

            {stats.map(([label, value]) => <p key={label}>{label}: <strong>{value}</strong></p>)}

            {["books", "pages"].map((name) => (
                <section key={name}>
                    <h2>{name === "books" ? "Books" : "Pages"} per month</h2>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={monthly}>
                            <XAxis dataKey="month" stroke="var(--muted)" />
                            <YAxis allowDecimals={false} stroke="var(--muted)" />
                            <Tooltip />
                            <Bar dataKey={name} fill="var(--primary)" />
                        </BarChart>
                    </ResponsiveContainer>
                </section>
            ))}
            <Achievements />
        </>
    )
}

export default Statistics