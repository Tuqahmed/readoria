import { useEffect, useState } from "react";
import { CircleCheck, CircleAlert } from "lucide-react"
import "../styles/toast.css"

function Toaster() {
    const [toasts, setToasts] = useState([])

    useEffect(() => {
        function show(e) {
            const item = { ...e.detail, id: crypto.randomUUID() }
            setToasts((list) => [...list, item])
            setTimeout(() => setToasts((list) => list.filter((t) => t.id !== item.id)), 4000)
        }
        window.addEventListener("toast", show)
        return () => window.removeEventListener("toast", show)
    }, [])

    return (
        <div className="toasts" aria-live="polite">
            {toasts.map((t) => (
                <div key={t.id} className={`toast ${t.type}`}>
                    {t.type === "error" ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
                    {t.message}
                </div>
            ))}
        </div>
    )
}

export default Toaster