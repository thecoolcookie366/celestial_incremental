const RAINBOW_SPECTRUM = [
    { id: "rb01", sym: "Cr", name: "Crimson",   color: "#ff1a40", bg: "linear-gradient(135deg, #6b0014, #ff1a40)", row: 0,  pos: 0, prev: null },
    { id: "rb02", sym: "Rd", name: "Red",       color: "#ff2a2a", bg: "linear-gradient(135deg, #7a0000, #ff2a2a)", row: 1,  pos: 0, prev: "rb01" },
    { id: "rb03", sym: "Vr", name: "Vermilion", color: "#ff5500", bg: "linear-gradient(135deg, #7a2600, #ff5500)", row: 2,  pos: 0, prev: "rb02" },
    { id: "rb04", sym: "Or", name: "Orange",    color: "#ff8800", bg: "linear-gradient(135deg, #7a3e00, #ff8800)", row: 3,  pos: 0, prev: "rb03" },
    { id: "rb05", sym: "Am", name: "Amber",     color: "#ffbb00", bg: "linear-gradient(135deg, #7a5800, #ffbb00)", row: 4,  pos: 0, prev: "rb04" },
    { id: "rb06", sym: "Gd", name: "Gold",      color: "#ffe100", bg: "linear-gradient(135deg, #756700, #ffe100)", row: 5,  pos: 0, prev: "rb05" },
    { id: "rb07", sym: "Yl", name: "Yellow",    color: "#f6ff00", bg: "linear-gradient(135deg, #6e7300, #f6ff00)", row: 6,  pos: 0, prev: "rb06" },
    { id: "rb08", sym: "Ch", name: "Chartreuse",color: "#b7ff00", bg: "linear-gradient(135deg, #527300, #b7ff00)", row: 7,  pos: 0, prev: "rb07" },
    { id: "rb09", sym: "Lm", name: "Lime",      color: "#70ff00", bg: "linear-gradient(135deg, #327300, #70ff00)", row: 8,  pos: 0, prev: "rb08" },
    { id: "rb10", sym: "Gr", name: "Green",     color: "#00e640", bg: "linear-gradient(135deg, #00661c, #00e640)", row: 9,  pos: 0, prev: "rb09" },
    { id: "rb11", sym: "Em", name: "Emerald",   color: "#00f281", bg: "linear-gradient(135deg, #006b39, #00f281)", row: 10, pos: 0, prev: "rb10" },
    { id: "rb12", sym: "Mn", name: "Mint",      color: "#00f5c4", bg: "linear-gradient(135deg, #006b55, #00f5c4)", row: 11, pos: 0, prev: "rb11" },
    { id: "rb13", sym: "Cy", name: "Cyan",      color: "#00e5ff", bg: "linear-gradient(135deg, #006370, #00e5ff)", row: 12, pos: 0, prev: "rb12" },
    { id: "rb14", sym: "Az", name: "Azure",     color: "#00a6ff", bg: "linear-gradient(135deg, #004970, #00a6ff)", row: 13, pos: 0, prev: "rb13" },
    { id: "rb15", sym: "Sk", name: "Sky",       color: "#2979ff", bg: "linear-gradient(135deg, #0f3373, #2979ff)", row: 14, pos: 0, prev: "rb14" },
    { id: "rb16", sym: "Bl", name: "Blue",      color: "#3b4dff", bg: "linear-gradient(135deg, #161f75, #3b4dff)", row: 15, pos: 0, prev: "rb15" },
    { id: "rb17", sym: "In", name: "Indigo",    color: "#6a2cbf", bg: "linear-gradient(135deg, #2e1154, #6a2cbf)", row: 16, pos: 0, prev: "rb16" },
    { id: "rb18", sym: "Vi", name: "Violet",    color: "#9d17b5", bg: "linear-gradient(135deg, #470952, #9d17b5)", row: 17, pos: 0, prev: "rb17" },
    { id: "rb19", sym: "Mg", name: "Magenta",   color: "#e60099", bg: "linear-gradient(135deg, #690046, #e60099)", row: 18, pos: 0, prev: "rb18" },
    { id: "rb20", sym: "Pk", name: "Pink",      color: "#ff5ca8", bg: "linear-gradient(135deg, #752048, #ff5ca8)", row: 19, pos: 0, prev: "rb19" },
    { id: "rb21", sym: "Pr", name: "Prism",     color: "#ffffff", bg: "linear-gradient(135deg, #ff2a2a 0%, #ffbb00 20%, #00e640 40%, #00e5ff 60%, #3b4dff 80%, #ff0099 100%)", row: 20, pos: 0, prev: "rb20" },
]

for (let i = 0; i < RAINBOW_SPECTRUM.length; i++) {
    const cfg = RAINBOW_SPECTRUM[i]
    const nextCfg = RAINBOW_SPECTRUM[i + 1] || null

    addLayer(cfg.id, {
        name: cfg.name,
        symbol: cfg.sym,
        universe: "RB",
        row: cfg.row,
        position: cfg.pos,
        branches: cfg.prev ? [cfg.prev] : [],
        color: cfg.color,
        tooltip: cfg.name,
        nodeStyle: {
            background: cfg.bg,
            backgroundOrigin: "border-box",
            borderColor: "rgba(0,0,0,0.5)",
            color: "#ffffff",
            textShadow: "0 1px 3px rgba(0,0,0,0.9)",
        },
        startData() {
            return { unlocked: true, points: new Decimal(0), gain: new Decimal(0) }
        },
        clickables: {
            11: {
                title() {
                    if (!cfg.prev) return `+${format(player[cfg.id].gain)} ${cfg.name} points`
                    return `Convert ${cfg.prev.toUpperCase()} for +${format(player[cfg.id].gain)} ${cfg.name} points`
                },
                canClick() {
                    if (!cfg.prev) return true
                    return player[cfg.prev].points.gte(10)
                },
                onClick() {
                    player[cfg.id].points = player[cfg.id].points.add(player[cfg.id].gain)
                    if (cfg.prev) player[cfg.prev].points = new Decimal(0)
                },
                style() {
                    return {
                        width: "320px",
                        minHeight: "65px",
                        borderRadius: "15px",
                        background: this.canClick() ? cfg.bg : "rgba(0,0,0,0.5)",
                        border: "3px solid rgba(0,0,0,0.5)",
                        color: "#ffffff",
                        fontFamily: "monospace",
                        fontSize: "14px",
                        textShadow: "0 1px 3px rgba(0,0,0,0.9)",
                    }
                },
            },
        },
        tabFormat: [
            ["blank", "20px"],
            ["raw-html", () => `You have <h2 style="color:${cfg.color}; text-shadow:0 0 12px ${cfg.color}">${format(player[cfg.id].points)}</h2> ${cfg.name} points`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
            ["raw-html", () => cfg.prev ? `<span style="opacity:0.8; font-size:14px">Boosts ${RAINBOW_SPECTRUM[i - 1].name} by <b>${format(player[cfg.id].points.add(1).pow(1.5))}x</b></span>` : `<span style="opacity:0.8; font-size:14px">The start!</span>`, { color: "white", fontFamily: "monospace" }],
            ["blank", "20px"],
            ["clickable", 11],
            ["blank", "20px"],
        ],
        update(diff) {
            const nextBoost = nextCfg && player[nextCfg.id] ? player[nextCfg.id].points.add(1).pow(1.5) : new Decimal(1)
            if (!cfg.prev) {
                player[cfg.id].gain = new Decimal(1).mul(nextBoost)
                player[cfg.id].points = player[cfg.id].points.add(player[cfg.id].gain.mul(diff))
            } else {
                const prevPts = player[cfg.prev] ? player[cfg.prev].points : new Decimal(0)
                player[cfg.id].gain = prevPts.gte(10) ? prevPts.div(10).pow(0.5).mul(nextBoost).floor() : new Decimal(0)
            }
        },
        layerShown() { return true },
    })
}