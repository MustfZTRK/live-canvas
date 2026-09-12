export function buildEmbedSrc(url: string): string {
    try {
        const u = new URL(url);
        const host = u.hostname.toLowerCase();

        if (host.includes("youtube.com") || host.includes("youtu.be")) {
            let videoId = "";
            if (host.includes("youtu.be")) {
                videoId = u.pathname.replace("/", "");
            } else {
                videoId = u.searchParams.get("v") ?? "";
            }
            if (videoId) {
                return `https://www.youtube.com/embed/${videoId}`;
            }
        }

        if (host.includes("twitter.com") || host.includes("x.com")) {
            return url;
        }

        if (host.includes("github.com")) {
            return url;
        }

        return url;
    } catch {
        return url;
    }
}

export function storeSession(token: string, user: any) {
    localStorage.setItem("liveCanvasToken", token);
    localStorage.setItem("liveCanvasUser", JSON.stringify(user));
}

export function getStoredUser() {
    const raw = localStorage.getItem("liveCanvasUser");
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function clearSession() {
    localStorage.removeItem("liveCanvasToken");
    localStorage.removeItem("liveCanvasUser");
}
