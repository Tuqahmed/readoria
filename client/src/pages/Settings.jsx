import { useState } from "react";
import { applyTheme, getTheme } from "../theme";
import Export from "../components/Export";
import ManageLabels from "../components/ManageLabels";
import { supabase } from "../supabase";

function Settings() {
    const [theme, setTheme] = useState(getTheme)

    function change(e) {
        setTheme(e.target.value)
        applyTheme(e.target.value)
    }

    async function deleteAccount() {
        if (window.prompt("This is permanent. Type DELETE to confirm.") !== "DELETE") return
        const { data: { user } } = await supabase.auth.getUser()
        const { data: files } = await supabase.storage.from("covers").list(user.id, { limit: 1000 })
        if (files?.length)
            await supabase.storage.from("covers").remove(files.map((f) => `${user.id}/${f.name}`))
        const { error } = await supabase.rpc("delete_my_account")
        if (error) return alert(error.message)
        await caches.delete("library-date")
        await supabase.auth.signOut({ scope: "local" })
    }

    return (
        <>
            <h1>Settings</h1>
            <label>
                Theme{" "}
                <select value={theme} onChange={change}>
                    <option value="light">Light</option>
                    <option value="dark">Midnight Library</option>
                    <option value="system">System</option>
                </select>
            </label>
            <ManageLabels />
            <Export />
            <button onClick={deleteAccount}>Delete my account</button>
        </>
    )
}

export default Settings