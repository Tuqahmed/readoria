import { useState } from "react";
import { NavLink } from "react-router"
import { House, Library, NotebookPen, CalendarDays, Menu, BookMarked, BookCopy, Quote,
    Target, ListChecks, ChartColumn, Sparkles, Settings, LogOut } from "lucide-react"
import { supabase } from "../supabase";

const primary = [
    ["/", "Home", House],
    ["/library", "Library", Library],
    ["/journal", "Journal", NotebookPen],
    ["/calendar", "Calendar", CalendarDays]
]

const more = [
    ["/bookshelf", "Bookshelf", BookMarked],
    ["/series", "Series", BookCopy],
    ["/quotes", "Quotes", Quote],
    ["/goals", "Goals", Target],
    ["/lists", "Reading Lists", ListChecks],
    ["/statistics", "Statistics", ChartColumn],
    ["/wrapped", "Wrapped", Sparkles],
    ["/settings", "Settings", Settings]
]

const toLink = ([to, label, Icon]) => (
    <NavLink key={to} to={to}><Icon size={18} /> {label}</NavLink>
)

function Nav() {
    const [open, setOpen] = useState(false)

    return (
        <nav>
            {primary.map(toLink)}
            <button className="more-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
                <Menu size={18} /> More
            </button>
            <div className={open ? "more-links open" : "more-links"} onClick={() => setOpen(false)}>
                {more.map(toLink)}
                <button onClick={async () => {
                    await supabase.auth.signOut()
                    await caches.delete("library-data")
                }}>
                    <LogOut size={18} /> Log out
                </button>
            </div>
        </nav>
    )
}

export default Nav