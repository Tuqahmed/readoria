import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, BookOpen, Play, Check } from "lucide-react"
import { supabase } from "../supabase";
import "./Calendar.css"
import Sessions from "../components/Sessions";

const pad = (n) => String(n).padStart(2, "0")
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function Calendar() {
    const [month, setMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
    const [events, setEvents] = useState([])
    const [selected, setSelected] = useState(key(new Date()))

    useEffect(() => {
        async function load() {
            const s = await supabase.from("reading_sessions").select("*, books(title")
            const r = await supabase.from("reading_instances").select("*, books(title")
            setEvents([
                ...(s.data ?? []).map((x) => ({ date: x.read_on, type: "session",
                    text: `Read ${x.end_page - x.start_page} pages of ${x.books.title}` })),
                ...(r.data ?? []).filter((x) => x.started_on).map((x) => ({
                    date: x.started_on, type: "start", text: `Started ${x.books.title}` })),
                ...(r.data ?? []).filter((x) => x.finished_on).map((x) => ({
                    date: x.finished_on, type: "finish", text: `Finished ${x.books.title}` }))
            ])
        }
        load()
    }, [])

    const year = month.getFullYear()
    const m = month.getMonth()
    const blanks = month.getDay()
    const days = new Date(year, m + 1, 0).getDate()
    const icons = { Session: BookOpen, start: Play, finish: Check }

    const readDays = new Set(events.filter((e) => e.type === "session").map((e) => e.date))
    let streak = 0
    const day = new Date()
    if (!readDays.has(key(day))) day.setDate(day.getDate() - 1)
    while (readDays.has(key(day))) {
        streak++
        day.setDate(day.getDate() - 1)
    }

    return (
        <>
            <h1>Reading Calendar</h1>
            <p>Current streak: {streak} days</p>

            <button onClick={() => setMonth(new Date(year, m - 1, 1))} aria-label="Previous month"><ChevronLeft size={16} /></button>
            {" "}{month.toLocaleDateString("en", { month: "long", year: "numeric" })}{" "}
            <button onClick={() => setMonth(new Date(year, m + 1, 1))} aria-label="Next month"><ChevronRight size={16} /></button>

            <div className="calendar">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <strong key={d}>{d}</strong>)}
                {Array.from({ length: blanks }, (_, i) => <span key={"b" + i} />)}
                {Array.from({ length: days }, (_, i) => {
                    const date = key(new Date(year, m, i + 1))
                    const found = events.filter((e) => e.date === date)
                    return (
                        <button key={date} className={date === selected ? "day selected" : "day"} onClick={() => setSelected(date)}>
                            {i + 1}
                            <span>{[...new Set(found.map((e) => e.type))].map((t) => {
                                const Icon = icons[t]
                                return <Icon key={t} size={12} aria-label={t} />
                            })}</span>
                        </button>
                    )
                })}
            </div>

            <h2>{selected}</h2>
            {events.filter((e) => e.date === selected).map((e, i) => <p key={i}>{e.text}</p>)}
        </>
    )
}

export default Calendar