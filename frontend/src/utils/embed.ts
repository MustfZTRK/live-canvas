export function getEmbedInfo(url: string) {
    try {
        const u = new URL(url);
        const host = u.hostname.replace("www.", "");

        // YouTube
        if (host.includes("youtube.com") || host.includes("youtu.be")) {
            let vid = "";
            if (host.includes("youtu.be")) {
                vid = u.pathname.slice(1);
            } else {
                vid = u.searchParams.get("v") || "";
            }
            if (vid) return { type: "youtube", icon: "🎥", src: `https://www.youtube.com/embed/${vid}`, title: "YouTube Video" };
        }

        // GitHub
        if (host === "github.com") {
            const parts = u.pathname.split("/").filter(Boolean);
            if (parts.length >= 2) {
                return {
                    type: "github",
                    icon: "🐙",
                    user: parts[0],
                    repo: parts[1],
                    title: `${parts[0]}/${parts[1]}`
                };
            }
            return { type: "github", icon: "🐙", title: "GitHub", user: parts[0] || "" };
        }

        // Twitter / X
        if (host === "twitter.com" || host === "x.com") {
            return { type: "twitter", icon: "🐦", title: "X (Twitter)", src: url };
        }

        // Instagram
        if (host.includes("instagram.com")) {
            return { type: "instagram", icon: "📸", title: "Instagram", src: url };
        }

        // LinkedIn
        if (host.includes("linkedin.com")) {
            return { type: "linkedin", icon: "🔗", title: "LinkedIn", src: url };
        }

        // Reddit
        if (host.includes("reddit.com")) {
            return { type: "reddit", icon: "🔴", title: "Reddit", src: url };
        }

        // Figma
        if (host.includes("figma.com")) {
            return { type: "figma", icon: "🎨", src: `https://www.figma.com/embed?embed_host=livecanvas&url=${encodeURIComponent(url)}`, title: "Figma Design" };
        }

        // Spotify
        if (host.includes("spotify.com")) {
            const path = u.pathname;
            return { type: "spotify", icon: "🎵", src: `https://open.spotify.com/embed${path}`, title: "Spotify" };
        }

        // Fallback for any other link
        return { type: "link", icon: "🌐", src: url, title: host, domain: host };
    } catch (e) {
        return { type: "link", icon: "🔗", src: url, title: "Bağlantı" };
    }
}
