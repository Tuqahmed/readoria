import { useState } from "react";
import { supabase } from "../supabase";

function AuthForm() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")

    async function handleSubmit(e) {
        e.preventDefault()
        const action = e.nativeEvent.submitter.value
        const details = { email, password }

        const { error } = action === "signup"
            ? await supabase.auth.signUp(details)
            : await supabase.auth.signInWithPassword(details)

        if (error) setMessage(error.message)
        else if (action === "signup") setMessage("Check your email to confirm.")
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="email" placeholder="Email" required
                value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" required minLength={6}
                value={password} onChange={(e) => setPassword(e.target.value)} />
            <button value="login">Log in</button>
            <button value="signup">Sign up</button>
            <p>{message}</p>
        </form>
    )
}

export default AuthForm