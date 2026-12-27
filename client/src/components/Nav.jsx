import { useState } from "react";
import { NavLink } from "react-router"
import { House, Library, NotebookPen, CalendarDays, Menu, BookMarked, BookCopy, Quote, Target, 
    ListChecks, ChartColumn, Sparkles, Settings, LogOut, PanelLeft } from "lucide-react"
import { supabase } from "../supabase";
import "../styles/nav.css"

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
]

const toLink = ([to, label, Icon]) => (
    <NavLink key={to} to={to} className="item" title={label}>
        <Icon size={18} strokeWidth={1.75} /> <span>{label}</span>
    </NavLink>
)

const brand = (
    <div className="brand">
        <img src="/favicon.png" alt="" width="32" height="32" /> <span>Readoria</span>
    </div>
)

async function logOut() {
    await supabase.auth.signOut()
    await caches.delete("library-data")
}

function Nav({ email }) {
    const [open, setOpen] = useState(false)
    const [collapsed, setCollapsed] = useState(localStorage.getItem("collapsed") === "yes")

    function toggle() {
        localStorage.setItem("collapsed", collapsed ? "no" : "yes")
        setCollapsed(!collapsed)
    }

    return (
        <>
            <header className="topbar">{brand}</header>
            <nav className={collapsed ? "sidebar collapsed" : "sidebar"}>
                {brand}
                {primary.map(toLink)}
                <button className="item more-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
                    <Menu size={18} /> <span>More</span>
                </button>
                <div className={open ? "more-links open" : "more-links"} onClick={() => setOpen(false)}>
                    {more.map(toLink)}
                    <div className="bottom">
                        {toLink(["/settings", "Settings", Settings])}
                        <p className="email">{email}</p>
                    <button className="item" onClick={logOut} title="Log out">
                        <LogOut size={18} /> <span>Log out</span>
                    </button>
                    <button className="item collapse" onClick={toggle} title="Collapse sidebar">
                        <PanelLeft size={18} /> <span>Collapse</span>
                    </button>
                    </div>
                </div>
            </nav>
        </>
    )
}

export default Nav