import { useState } from "react";
import { applyTheme, getTheme } from "../theme";
import Export from "../components/Export";

function Settings() {
    const [theme, setTheme] = useState(getTheme)

    function change(e) {
        setTheme(e.target.value)
        applyTheme(e.target.value)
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
            <Export />
        </>
    )
}

export default Settings