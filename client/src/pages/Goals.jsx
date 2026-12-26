import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import MonthlyGoal from "../components/MonthlyGoal";
import Challenges from "../components/Challenges";

function Goals() {
    const [year, setYear] = useState(new Date().getFullYear())
    const [goal, setGoal] = useState(null)
    const [done, setDone] = useState({ books: 0, pages: 0, minutes: 0 })
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function load() {
            const from = `${year}-01-01`
            const to = `${year}-12-31`
            const g = await supabase.from("goals").select("*").eq("year", year).maybeSingle()
            const r = await supabase.from("reading_instances").select("id")
                .gte("finished_on", from).lte("finished_on", to)
            const s = await supabase.from("reading_sessions").select("start_page, end_page, minutes")
                .gte("read_on", from).lte("read_on", to)
            setGoal(g.data)
            setDone({
                books: r.data?.length ?? 0,
                pages: s.data?.reduce((n, x) => n + x.end_page - x.start_page, 0) ?? 0,
                minutes: s.data?.reduce((n, x) => n + (x.minutes ?? 0), 0) ?? 0
            })
        }
        load()
    }, [year, refresh])

    async function save(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        const { error } = await supabase.from("goals").upsert({
            year, books: v.books || null, pages: v.pages || null, minutes: v.minutes || null
        })
        if (error) alert(error.message)
        else setRefresh((n) => n + 1)
    }

    const names = { books: "Books", pages: "Pages", minutes: "Minutes" }

    return (
        <>
            <h1>Reading Goals</h1>
            <select aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {[2025, 2026, 2027, 2028].map((y) => <option key={y}>{y}</option>)}
            </select>

            {Object.entries(names).map(([key, label]) => goal?.[key] && (
                <div key={key}>
                    <p>{label}: {done[key]} of {goal[key]} ({Math.max(0, goal[key] - done[key])} to go)</p>
                    <progress value={done[key]} max={goal[key]} />
                </div>
            ))}

            <form key={`${year}-${JSON.stringify(goal)}`} onSubmit={save}>
                {Object.entries(names).map(([key, label]) => (
                    <label key={key}>{label} goal <input name={key} type="number" min="1" defaultValue={goal?.[key] ?? ""} /></label>
                ))}
                <button>Save goals</button>
            </form>
            <MonthlyGoal />
            <Challenges />
        </>
    )
}

export default Goals