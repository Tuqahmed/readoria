import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router"
import { useEditor, EditorContent } from "@tiptap/react"
import starterKit from "@tiptap/starter-kit"
import { Bold, Italic, Heading2, List, ListOrdered } from "lucide-react"
import { supabase } from "../supabase";
import Labels from "../components/Labels";

function toHtml(text) {
    if (text.startsWith("<")) return text
    const safe = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    return safe.split("\n").map((line) => `<p>${line}</p>`).join("")
}

function Editor({ entry }) {
    const [status, setStatus] = useState("Saved")
    const changes = useRef({})
    const timer = useRef(null)
    const queue = useRef(Promise.resolve())

    function save() {
        queue.current = queue.current.then(async () => {
            const patch = changes.current
            if (Object.keys(patch).length === 0) return
            changes.current = {}
            setStatus("Saving...")
            const { error } = await supabase.from("journal_entries").update(patch).eq("id", entry.id)
            if (error) {
                changes.current = { ...patch, ...changes.current }
                setStatus("Save failed. Keep this page open and type to retry.")
            } else setStatus("Saved")
        })
    }

    function edit(patch) {
        changes.current = { ...changes.current, ...patch}
        setStatus("Unsaved changes")
        clearTimeout(timer.current)
        timer.current = setTimeout(save, 1000)
    }

    const editor = useEditor({
        extensions: [starterKit],
        content: toHtml(entry.content),
        onUpdate: ({ editor }) => edit({ content: editor.getHTML() })
    })

    useEffect(() => {
        const warn = (e) => Object.keys(changes.current).length && e.preventDefault()
        window.addEventListener("beforeunload", warn)
        return () => {
            window.removeEventListener("beforeunload", warn)
            clearTimeout(timer.current)
            save()
        }
    }, [])

    const tools = [
        ["Bold", Bold, () => editor.chain().focus().toggleBold().run()],
        ["Italic", Italic, () => editor.chain().focus().toggleItalic().run()],
        ["Heading", Heading2, () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
        ["Bullet list", List, () => editor.chain().focus().toggleBulletList().run()],
        ["Numbered list", ListOrdered, () => editor.chain().focus().toggleOrderedList().run()]
    ]

    return (
        <>
            <Link to="/journal">Back to journal</Link>
            <p>{status}</p>
            <input aria-label="Title" placeholder="Title" defaultValue={entry.title ?? ""}
                onChange={(e) => edit({ title: e.target.value })} />
            <div>
                {tools.map(([label, Icon, action]) => (
                    <button key={label} type="button" aria-label={label} onClick={action}>
                        <Icon size={16} />
                    </button>
                ))}
            </div>
            <EditorContent editor={editor} className="editor" />
        </>
    )
}

function JournalEntry() {
    const { id } = useParams()
    const [entry, setEntry] = useState(null)

    useEffect(() => {
        supabase.from("journal_entries").select("*").eq("id", id).single()
            .then(({ data }) => setEntry(data))
    }, [id])

    return entry?.id === id ? <Editor key={id} entry={entry} /> : <p>Loading...</p>
}

export default JournalEntry