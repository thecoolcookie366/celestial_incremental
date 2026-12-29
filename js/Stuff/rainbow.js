const RAINBOW_SPECTRUM = [
    { id: "rb01", sym: "Rd", name: "Red",     color: "#ff2a2a", bg: "linear-gradient(135deg, #7a0000, #ff2a2a)", row: 0, pos: 0, prev: null },
    { id: "rb02", sym: "Or", name: "Orange",  color: "#ff7b00", bg: "linear-gradient(135deg, #7a3800, #ff7b00)", row: 0, pos: 1, prev: "rb01" },
    { id: "rb03", sym: "Am", name: "Amber",   color: "#ffb700", bg: "linear-gradient(135deg, #7a5600, #ffb700)", row: 0, pos: 2, prev: "rb02" },
    { id: "rb04", sym: "Yl", name: "Yellow",  color: "#ffee00", bg: "linear-gradient(135deg, #756d00, #ffee00)", row: 1, pos: 0, prev: "rb03" },
    { id: "rb05", sym: "Lm", name: "Lime",    color: "#9dff00", bg: "linear-gradient(135deg, #437000, #9dff00)", row: 1, pos: 1, prev: "rb04" },
    { id: "rb06", sym: "Gr", name: "Green",   color: "#00e640", bg: "linear-gradient(135deg, #00661c, #00e640)", row: 1, pos: 2, prev: "rb05" },
    { id: "rb07", sym: "Mn", name: "Mint",    color: "#00f5a0", bg: "linear-gradient(135deg, #006b46, #00f5a0)", row: 2, pos: 0, prev: "rb06" },
    { id: "rb08", sym: "Cy", name: "Cyan",    color: "#00e5ff", bg: "linear-gradient(135deg, #006370, #00e5ff)", row: 2, pos: 1, prev: "rb07" },
    { id: "rb09", sym: "Sk", name: "Sky",     color: "#2998ff", bg: "linear-gradient(135deg, #0f4273, #2998ff)", row: 2, pos: 2, prev: "rb08" },
    { id: "rb10", sym: "Bl", name: "Blue",    color: "#3b4dff", bg: "linear-gradient(135deg, #161f75, #3b4dff)", row: 3, pos: 0, prev: "rb09" },
    { id: "rb11", sym: "In", name: "Indigo",  color: "#7b2cbf", bg: "linear-gradient(135deg, #351154, #7b2cbf)", row: 3, pos: 1, prev: "rb10" },
    { id: "rb12", sym: "Vi", name: "Violet",  color: "#b5179e", bg: "linear-gradient(135deg, #520947, #b5179e)", row: 3, pos: 2, prev: "rb11" },
    { id: "rb13", sym: "Mg", name: "Magenta", color: "#ff007f", bg: "linear-gradient(135deg, #730039, #ff007f)", row: 4, pos: 0, prev: "rb12" },
    { id: "rb14", sym: "Pk", name: "Pink",    color: "#ff70a6", bg: "linear-gradient(135deg, #752b48, #ff70a6)", row: 4, pos: 1, prev: "rb13" },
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