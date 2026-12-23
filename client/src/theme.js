const systemDark = window.matchMedia("(prefers-color-scheme: dark)")

export function getTheme() {
    return localStorage.getItem("theme") || "system"
}

export function applyTheme(choice = getTheme()) {
    localStorage.setItem("theme", choice)
    const dark = choice === "dark" || (choice === "system" && systemDark.matches)
    document.documentElement.dataset.theme = dark ? "dark" : "light"
}

systemDark.addEventListener("change", () => applyTheme())