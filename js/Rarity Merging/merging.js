const RMG_RARITIES = [
    { name: "Garbage",   color: "#e6ccb2", border: "#9c6644", bg: "linear-gradient(135deg, #241710 0%, #5c3d2e 100%)" },
    { name: "Common",    color: "#f2f2f2", border: "#999999", bg: "linear-gradient(135deg, #262626 0%, #595959 100%)" },
    { name: "Uncommon",  color: "#9ef01a", border: "#70e000", bg: "linear-gradient(135deg, #132a02 0%, #38660a 100%)" },
    { name: "Rare",      color: "#7cc6fe", border: "#3a86ff", bg: "linear-gradient(135deg, #071936 0%, #16498c 100%)" },
    { name: "Epic",      color: "#e0aaff", border: "#9d4edd", bg: "linear-gradient(135deg, #240046 0%, #5a189a 100%)" },
    { name: "Legendary", color: "#ffd166", border: "#f77f00", bg: "linear-gradient(135deg, #3d1d02 0%, #9c4a08 100%)" },
    { name: "Mythic",    color: "#ff8fa3", border: "#e63946", bg: "linear-gradient(135deg, #3b080c 0%, #8f1620 100%)" },
    { name: "Godly",     color: "#fff75e", border: "#ffd60a", bg: "linear-gradient(135deg, #423902 0%, #998508 100%)" },
    { name: "Divine",    color: "#90e0ef", border: "#00f5d4", bg: "linear-gradient(135deg, #083836 0%, #147a75 100%)" },
    { name: "Immortal",  color: "#80ed99", border: "#2ec4b6", bg: "linear-gradient(135deg, #083312 0%, #187a2e 100%)" },
    { name: "Ethereal",  color: "#ffccd5", border: "#ff0a54", bg: "linear-gradient(135deg, #470316 0%, #a30b37 100%)" },
    { name: "Amazing",   color: "#ffc8dd", border: "#ff70a6", bg: "linear-gradient(135deg, #4a152b 0%, #a63865 100%)" },
    { name: "Prime",     color: "#ffffff", border: "#e0e0e0", bg: "linear-gradient(135deg, #333333 0%, #808080 50%, #333333 100%)" },
    { name: "Rainbow",   color: "#ffffff", border: "#ffbe0b", bg: "linear-gradient(90deg, #b80000, #c46200, #9e9600, #008f11, #00778f, #18009e, #6d009e)" },
    { name: "Galactic",  color: "#cdb4db", border: "#8338ec", bg: "linear-gradient(135deg, #10002b 0%, #3c096c 50%, #240046 100%)" },
    { name: "Ultima",    color: "#ff9e80", border: "#ff3d00", bg: "linear-gradient(135deg, #3d0c02 0%, #9e2a11 50%, #ff5722 100%)" },
]

function getRarityInfo(level) {
    if (level === -1) return { label: "Infinity?", color: "#ff758f", border: "#ff0055", bg: "linear-gradient(135deg, #2b0014 0%, #000000 100%)" }
    if (!level || level <= 0) return { label: "Empty", color: "#666666", border: "rgba(255,255,255,0.2)", bg: "#111111" }
    const rarityIndex = Math.floor((level - 1) / 1001)
    const plus = (level - 1) % 1001
    if (rarityIndex >= RMG_RARITIES.length) {
        const infPlus = level - (RMG_RARITIES.length * 1001 + 1)
        return {
            label: infPlus > 0 ? `Infinity+${formatWhole(infPlus)}` : "Infinity",
            color: "#ffffff",
            border: "#ff00ff",
            bg: "radial-gradient(circle, #ffffff 0%, #d500f9 45%, #000000 100%)",
        }
    }
    const r = RMG_RARITIES[rarityIndex]
    return {
        label: plus > 0 ? `${r.name}+${formatWhole(plus)}` : r.name,
        color: r.color,
        border: r.border,
        bg: r.bg,
    }
}

function getStarterUpgradeCost() {
    let bought = 0
    if (hasUpgrade("rmg", 11)) bought++
    if (hasUpgrade("rmg", 12)) bought++
    if (hasUpgrade("rmg", 13)) bought++
    return Decimal.pow(2, bought).mul(250)
}

function makeMergeTab(title, shortName, currencyKey, accentColor) {
    return {
        title() { return title },
        buttonStyle() {
            return {
                color: "white",
                background: "rgba(0, 0, 0, 0.5)",
                border: `2px solid ${accentColor}`,
                borderRadius: "4px",
                margin: "0 4px",
            }
        },
        unlocked() { return false },
        content: [
            ["blank", "15px"],
            ["raw-html", () => `You have <h2 style="color: ${accentColor}; text-shadow: 0 0 10px ${accentColor}80">${formatSimple(player.rmg[currencyKey], 2)}</h2> ${shortName}`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
            ["blank", "20px"],
        ],
    }
}

function getRmgBaseSpawnLevel() {
    return 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + (hasUpgrade("rr", 23) ? 2 : 0) + (hasUpgrade("rmg", 33) ? 3 : 0) + (hasUpgrade("rmg", 52) ? 2 : 0) + (typeof isRcActive === "function" && isRcActive(201) ? (2 + Math.floor(getRcLevel(201) / 2)) : 0)
}

function getRmgSpawnCooldown() {
    let cd = hasUpgrade("rmg", 12) ? new Decimal(5) : new Decimal(10)
    if (typeof getBuyableAmount === "function" && player.rr) {
        cd = cd.mul(Decimal.pow(0.85, getBuyableAmount("rr", 12)))
    }
    if (typeof getRcLevel === "function" && getRcLevel(104) > 0) cd = cd.mul(1 - Math.min(0.5, getRcLevel(104) * 0.02))
    if (typeof isRcActive === "function" && isRcActive(202)) cd = cd.div(2 + getRcLevel(202) * 0.25)
    if (typeof getSevenBoostsMult === "function") cd = cd.div(getSevenBoostsMult())
    if (typeof getProcMult === "function") cd = cd.mul(getProcMult("spawnSpeed"))
    return cd
}

function getRmgReMergeBoost() {
    const lv109 = typeof getRcLevel === "function" ? getRcLevel(109) : 0
    const eff109 = lv109 <= 10 ? lv109 : 10 + Math.pow(lv109 - 10, 0.35) * 2
    const rmExp = Math.min(4, 1.5 + eff109 * 0.05)
    let boost = player.rmg.reMergePoints.add(1).pow(rmExp)
    if (boost.gt(1000)) {
        boost = boost.div(1000).pow(0.25).mul(1000)
    }
    if (typeof isRcActive === "function" && isRcActive(302)) {
        boost = boost.div(10 + getRcLevel(302) * 2)
    }
    return boost
}

addLayer("rmg", {
    name: "Rarity Merging",
    symbol: "Rm",
    universe: "RM",
    row: 1,
    position: 0,
    startData() {
        return {
            unlocked: true,
            points: new Decimal(0), // fixes obscure bug
            selectedSlot: null,
            rmgReqs: [false, false, false, false],
            rmgStarted: false,
            spawnCooldown: new Decimal(0),
            autoRemergeOn: true,
            climbingTier: 1,
            climbingTimer: new Decimal(0),

            mergePoints: new Decimal(0),
            reMergePoints: new Decimal(0),
            reReMergePoints: new Decimal(0),
            re3MergePoints: new Decimal(0),
            re4MergePoints: new Decimal(0),
            re5MergePoints: new Decimal(0),
            re6MergePoints: new Decimal(0),
            re7MergePoints: new Decimal(0),
            re8MergePoints: new Decimal(0),
            re9MergePoints: new Decimal(0),

            mergePointsPerSecond: new Decimal(0),
            reMergePointsOnReset: new Decimal(0),
            reReMergePointsOnReset: new Decimal(0),
            re3MergePointsOnReset: new Decimal(0),
            re4MergePointsOnReset: new Decimal(0),
            re5MergePointsOnReset: new Decimal(0),
            re6MergePointsOnReset: new Decimal(0),
            re7MergePointsOnReset: new Decimal(0),
            re8MergePointsOnReset: new Decimal(0),
            re9MergePointsOnReset: new Decimal(0),
        }
    },
    fixData() {
        if (!Array.isArray(player.rmg.rmgReqs)) player.rmg.rmgReqs = [false, false, false, false]
    },
    nodeStyle: {
        background: "linear-gradient(45deg, #ff0000, #000000, #0000ff)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(0,0,0,0.5)",
        color: "rgba(255,255,255,0.8)",
    },
    tooltip: "Rarity Merging",
    color: "#3ecc53",
    microtabs: {
        stuff: {
            "Requirements": {
                title() { return "Requirements" },
                buttonStyle() { return { color: "white", background: "rgba(0,0,0,0.5)", border: "2px solid #9d4edd", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return !player.rmg.rmgStarted },
                content: [
                    ["blank", "20px"],
                    ["raw-html", () => `<span style="font-size:22px; letter-spacing:1px">Are you ready?</span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "20px"],
                    ["row", [["clickable", 101], ["clickable", 102], ["clickable", 103], ["clickable", 104]]],
                    ["blank", "20px"],
                    ["clickable", 105],
                    ["blank", "20px"],
                ],
            },
            "Merging": {
                title() { return "Merging" },
                buttonStyle() {
                    return {
                        color: "white",
                        background: "rgba(0, 0, 0, 0.5)",
                        border: "2px solid #ffffff",
                        borderRadius: "4px",
                        margin: "0 4px",
                    }
                },
                unlocked() { return Boolean(player.rmg.rmgStarted) },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #ffffff; text-shadow: 0 0 10px rgba(255,255,255,0.5)">${formatSimple(player.rmg.mergePoints, 2)}</h2> merge points <span style="opacity:0.8">(+${format(player.rmg.mergePointsPerSecond)}/s)</span>`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => `<span style="opacity:0.7; font-size:13px">The highest rarity you have boosts gain.</span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["clickable", 11],
                    ["blank", "15px"],
                    ["raw-html", () => {
                        if (typeof isRmgGridReplaced !== "function" || !isRmgGridReplaced()) return ""
                        const tier = Math.max(1, player.rmg.climbingTier || 1)
                        const info = getRarityInfo(tier)
                        const maxT = getClimbingRarityInterval()
                        const rem = player.rmg.climbingTimer || new Decimal(0)
                        return `<div style="width:260px; margin:10px auto; padding:18px; border-radius:16px; background:${info.bg}; color:${info.color}; border:4px solid ${info.border}; box-shadow:0 0 22px ${info.border}; font-family:monospace">
                            <div style="font-size:11px; opacity:0.85">Where did the rarity go...</div>
                            <div style="font-size:22px; font-weight:bold; margin:6px 0">${info.label}</div>
                            <div style="font-size:12px">Tier ${formatWhole(tier)}</div>
                            <div style="font-size:11px; margin-top:8px; opacity:0.9">+1 tier in ${formatSimple(rem, 2)}s (every ${formatSimple(maxT, 2)}s)</div>
                        </div>`
                    }, { fontFamily: "monospace" }],
                    "grid",
                    ["blank", "25px"],
                    ["upgrades", [1, 2, 3, 4]],
                    ["blank", "25px"],
                ],
            },
            "Re-merging": {
                title() { return "Re-merging" },
                buttonStyle() { return { color: "white", background: "rgba(0, 0, 0, 0.5)", border: "2px solid #ff4d4d", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return hasUpgrade("rmg", 41) },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #ff4d4d; text-shadow: 0 0 10px rgba(255,77,77,0.5)">${formatSimple(player.rmg.reMergePoints, 2)}</h2> re-merge points`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => {
                        const b = getRmgReMergeBoost()
                        const sc = b.gt(1000) ? ` <span style="color:#ffd166">(softcapped)</span>` : ""
                        return `<span style="opacity:0.8; font-size:14px">Boosting merge points by <b style="color:#ff8080">${format(b)}x</b>${sc}</span>`
                    }, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["clickable", 201],
                    ["blank", "20px"],
                    ["upgrades", [5, 6]],
                    ["blank", "20px"],
                ],
            },
            "Re-re-merging": {
                title() { return "Re-re-merging" },
                buttonStyle() { return { color: "white", background: "rgba(0, 0, 0, 0.5)", border: "2px solid #b381d0", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return typeof hasRmfMilestone === "function" && hasRmfMilestone(4) },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #b381d0; text-shadow: 0 0 10px rgba(179,129,208,0.5)">${formatSimple(player.rmg.reReMergePoints, 2)}</h2> re-re-merge points`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => `<span style="opacity:0.8; font-size:14px">Boosting re-merge points by <b style="color:#d6b3f0">${format(player.rmg.reReMergePoints.add(1).pow(1.25))}x</b></span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["clickable", 202],
                    ["clickable", 203],
                    ["blank", "20px"],
                    ["upgrades", [7, 8, 9]],
                    ["blank", "20px"],
                ],
            },
            "Re³-merging": {
                title() { return "Re³-merging" },
                buttonStyle() { return { color: "white", background: "rgba(0, 0, 0, 0.5)", border: "2px solid #3ecc53", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return typeof hasRmfMilestone === "function" && hasRmfMilestone(7) },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #3ecc53; text-shadow: 0 0 10px rgba(62,204,83,0.5)">${formatSimple(player.rmg.re3MergePoints, 2)}</h2> re³-merge points`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => `<span style="opacity:0.8; font-size:14px">Boosting re-re-merge points by <b style="color:#7ae582">${format(player.rmg.re3MergePoints.add(1).pow(1.5))}x</b></span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["clickable", 204],
                    ["blank", "20px"],
                ],
            },
            "Re⁴-merging": makeMergeTab("Re⁴-merging", "re⁴-merge points", "re4MergePoints", "#00d4ff"),
            "Re⁵-merging": makeMergeTab("Re⁵-merging", "re⁵-merge points", "re5MergePoints", "#f3eb56"),
            "Re⁶-merging": makeMergeTab("Re⁶-merging", "re⁶-merge points", "re6MergePoints", "#5b6eff"),
            "Re⁷-merging": makeMergeTab("Re⁷-merging", "re⁷-merge points", "re7MergePoints", "#ff4da6"),
            "Re⁸-merging": makeMergeTab("Re⁸-merging", "re⁸-merge points", "re8MergePoints", "#00f5d4"),
            "Re⁹-merging": makeMergeTab("Re⁹-merging", "re⁹-merge points", "re9MergePoints", "#ff9e00"),
        },
    },
    grid: {
        rows: 5,
        cols: 5,
        getStartData(id) { return 0 },
        getUnlocked(id) {
            if (typeof isRmgGridReplaced === "function" && isRmgGridReplaced()) return false
            const sz = typeof getRmgGridSize === "function" ? getRmgGridSize() : 4
            return Math.floor(id / 100) <= sz && (id % 100) <= sz
        },
        getCanClick(data, id) { return data > 0 || player.rmg.selectedSlot !== null },
        onClick(data, id) {
            if (data === -1) return
            const sel = player.rmg.selectedSlot
            if (sel === null) {
                if (data > 0) player.rmg.selectedSlot = id
                return
            }
            if (sel === id) {
                player.rmg.selectedSlot = null
                return
            }
            const selLevel = getGridData("rmg", sel)
            if (data === selLevel && selLevel > 0) {
                setGridData("rmg", id, selLevel + 1)
                setGridData("rmg", sel, 0)
                player.rmg.selectedSlot = null
            } else if (data === 0 && selLevel > 0) {
                setGridData("rmg", id, selLevel)
                setGridData("rmg", sel, 0)
                player.rmg.selectedSlot = null
            } else if (data > 0) {
                player.rmg.selectedSlot = id
            }
        },
        getDisplay(data, id) {
            if (data === 0) return `<span style="opacity:0.45; font-size:12px">Empty</span>`
            const info = getRarityInfo(data)
            const tierText = data === -1 ? "Tier -1" : `Tier ${formatWhole(data)}`
            return `<div style="line-height:1.3">
                <b style="font-size:13px">${info.label}</b><br>
                <span style="font-size:10px; opacity:0.8">${tierText}</span>
            </div>`
        },
        getStyle(data, id) {
            const info = getRarityInfo(data)
            const isSelected = player.rmg.selectedSlot === id
            return {
                width: "138px",
                height: "76px",
                margin: "5px",
                borderRadius: "15px",
                background: info.bg,
                color: info.color,
                textShadow: "0 1px 4px rgba(0, 0, 0, 0.95)",
                border: isSelected ? "3px solid #ffe600" : `3px solid ${info.border}`,
                boxShadow: isSelected
                    ? "0 0 16px rgba(255, 230, 0, 0.85), inset 0 0 10px rgba(255, 230, 0, 0.35)"
                    : (data > 0 ? "0 4px 10px rgba(0,0,0,0.5), inset 0 0 12px rgba(0,0,0,0.55)" : "inset 0 0 10px rgba(0,0,0,0.8)"),
                transition: "all 0.12s ease",
                fontFamily: "monospace",
            }
        },
    },
    upgrades: {
        11: {
            title: "Just more inflation...",
            description: "2.5x merge points.",
            branches: [21], 
            cost() { return getStarterUpgradeCost() },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            currencyInternalName: "mergePoints",
            currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost()) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost()) },
            style() {
                const bought = hasUpgrade("rmg", 11)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "white",
                    border: bought ? "2px solid #ff8fa3" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #590606, #d90429)"
                        : (this.canAfford() ? "#2b1216" : "#1a1a1a"),
                }
            },
        },
        12: {
            title: "Speeding it up",
            description: "Reduce spawn cooldown to 5s. (from 10s)",
            branches: [21], 
            cost() { return getStarterUpgradeCost() },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            currencyInternalName: "mergePoints",
            currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost()) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost()) },
            style() {
                const bought = hasUpgrade("rmg", 12)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "white",
                    border: bought ? "2px solid #80ed99" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #083312, #2ec4b6)"
                        : (this.canAfford() ? "#102b18" : "#1a1a1a"),
                }
            },
        },
        13: {
            title: "OH THE CONVENIENCE! (said in a weird tone)",
            description: "Rarities spawn 1 tier higher.",
            branches: [21], 
            cost() { return getStarterUpgradeCost() },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            currencyInternalName: "mergePoints",
            currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost()) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost()) },
            style() {
                const bought = hasUpgrade("rmg", 13)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "white",
                    border: bought ? "2px solid #7cc6fe" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #071936, #1c64d1)"
                        : (this.canAfford() ? "#0e1d36" : "#1a1a1a"),
                }
            },
            onPurchase() {
                for (let r = 1; r <= 4; r++) {
                    for (let c = 1; c <= 4; c++) {
                        const id = r * 100 + c
                        if (getGridData("rmg", id) === 1) {
                            setGridData("rmg", id, 2)
                        }
                    }
                }
            },
        },
        21: {
            title: "A new layer already?",
            description: "Unlock a new layer (not reset layer in this layer)",
            cost: new Decimal(6000),
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            unlocked() { return hasUpgrade("rmg", 11) && hasUpgrade("rmg", 12) && hasUpgrade("rmg", 13) },
            canAfford() { return player.rmg.mergePoints.gte(this.cost) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 21)
                return {
                    width: "260px",
                    minHeight: "115px",
                    margin: "35px 10px 10px 10px",
                    borderRadius: "14px",
                    fontFamily: "monospace",
                    color: bought ? "#000000" : "#ffffff",
                    border: bought ? "3px solid #ffffff" : "2px solid rgba(255,255,255,0.6)",
                    boxShadow: bought ? "0 0 20px #ffffff" : "none",
                    background: bought
                        ? "linear-gradient(135deg, #ffffff 0%, #dcdcdc 100%)"
                        : (this.canAfford() ? "#2b2b2b" : "#151515"),
                }
            },
        },
        31: {
            title: "4e17 to 2.5e20 btw",
            description: "The highest rarity gain increases from 1.5x to 1.6x.",
            cost: new Decimal(50000),
            branches:[21],
            unlocked() { return hasUpgrade("rmg", 21) },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 31)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "35px 6px 6px 6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: bought ? "#000000" : "#ffffff",
                    border: bought ? "2px solid #90e0ef" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #00b4d8, #00f5d4)"
                        : (this.canAfford() ? "#0b2e36" : "#1a1a1a"),
                }
            },
        },
        32: {
            title: "And finally we can... do the backwards synergy",
            description() { return `Merge points boost automation shard gain.<br>Currently: ${format(this.effect())}x` },
            cost: new Decimal(150000),
            branches:[21],
            unlocked() { return hasUpgrade("rmg", 21) },
            effect() { return player.rmg.mergePoints.add(1).log10().add(1).pow(0.75) },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 32)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "35px 6px 6px 6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "#ffffff", textShadow: "0 1px 3px rgba(0,0,0,0.9)",
                    border: bought ? "2px solid #ff85b3" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #ff007f, #ff70a6)"
                        : (this.canAfford() ? "#360b22" : "#1a1a1a"),
                }
            },
        },
        33: {
            title: "3 of a thousand!",
            description: "Base spawn tier +3.",
            cost: new Decimal(400000),
            branches:[21],
            unlocked() { return hasUpgrade("rmg", 21) },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost) },
            onPurchase() {
                const minLvl = 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + (hasUpgrade("rr", 23) ? 2 : 0) + 3
                for (let r = 1; r <= 4; r++) {
                    for (let c = 1; c <= 4; c++) {
                        const id = r * 100 + c
                        const cur = getGridData("rmg", id)
                        if (cur > 0 && cur < minLvl) setGridData("rmg", id, minLvl)
                    }
                }
            },
            style() {
                const bought = hasUpgrade("rmg", 33)
                return {
                    width: "190px",
                    minHeight: "110px",
                    margin: "35px 6px 6px 6px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: bought ? "#000000" : "#ffffff",
                    border: bought ? "2px solid #fff75e" : "2px solid rgba(255,255,255,0.4)",
                    background: bought
                        ? "linear-gradient(135deg, #ffb703, #fff75e)"
                        : (this.canAfford() ? "#362e0b" : "#1a1a1a"),
                }
            },
        },
        41: {
            title: "I told you there would be timewalls.",
            description: "Unlock Re-merging.",
            cost: new Decimal(1e6),
            branches:[31,32,33],
            unlocked() { return hasUpgrade("rmg", 31) && hasUpgrade("rmg", 32) && hasUpgrade("rmg", 33) },
            currencyDisplayName: "merge points", currencyInternalName: "mergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.mergePoints.gte(this.cost) },
            pay() { player.rmg.mergePoints = player.rmg.mergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 41)
                return {
                    width: "260px",
                    minHeight: "115px",
                    margin: "35px 10px 10px 10px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "#ffffff",
                    border: bought ? "3px solid #ffffff" : "2px solid rgba(255,255,255,0.45)",
                    boxShadow: bought ? "0 0 22px rgba(255,255,255,0.75)" : "none",
                    background: bought
                        ? "linear-gradient(135deg, #000000 0%, #2b2b2b 100%)"
                        : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)"),
                }
            },
        },
        51: {
            title: "Wait, why didn't this layer reset??",
            description: "x3 automation shards.",
            cost: new Decimal(1),
            unlocked() { return hasUpgrade("rmg", 41) },
            currencyDisplayName: "re-merge points", currencyInternalName: "reMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reMergePoints.gte(this.cost) },
            pay() { player.rmg.reMergePoints = player.rmg.reMergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 51)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #860000, #ff1a1a)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        52: {
            title: "And of course it's just more tiers.",
            description: "+2 base rarity tier.",
            cost: new Decimal(2),
            unlocked() { return hasUpgrade("rmg", 41) },
            currencyDisplayName: "re-merge points", currencyInternalName: "reMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reMergePoints.gte(this.cost) },
            pay() { player.rmg.reMergePoints = player.rmg.reMergePoints.sub(this.cost) },
            onPurchase() {
                const minLvl = 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + (hasUpgrade("rr", 23) ? 2 : 0) + (hasUpgrade("rmg", 33) ? 3 : 0) + 2
                for (let r = 1; r <= 4; r++) {
                    for (let c = 1; c <= 4; c++) {
                        const id = r * 100 + c
                        const cur = getGridData("rmg", id)
                        if (cur > 0 && cur < minLvl) setGridData("rmg", id, minLvl)
                    }
                }
            },
            style() {
                const bought = hasUpgrade("rmg", 52)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #860000, #ff1a1a)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        53: {
            title: "WHY IS THE GAIN RUNNING AWAY!!",
            description() { return `Re-merge boost automation shards.<br>Currently: ${format(this.effect())}x` },
            cost: new Decimal(3),
            unlocked() { return hasUpgrade("rmg", 41) },
            effect() { return player.rmg.reMergePoints.add(1).pow(0.75) },
            currencyDisplayName: "re-merge points", currencyInternalName: "reMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reMergePoints.gte(this.cost) },
            pay() { player.rmg.reMergePoints = player.rmg.reMergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 53)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #860000, #ff1a1a)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        61: {
            title: "Uhm... why?",
            description: "Unlock Rarity Cards.",
            cost: new Decimal(5),
            branches:[51,52,53],
            unlocked() { return hasUpgrade("rmg", 51) && hasUpgrade("rmg", 52) && hasUpgrade("rmg", 53) },
            currencyDisplayName: "re-merge points",
            currencyInternalName: "reMergePoints",
            currencyLayer: "rmg",
            canAfford() { return player.rmg.reMergePoints.gte(this.cost) },
            pay() { player.rmg.reMergePoints = player.rmg.reMergePoints.sub(this.cost) },
            style() {
                const bought = hasUpgrade("rmg", 61)
                return {
                    width: "260px",
                    minHeight: "115px",
                    margin: "35px 10px 10px 10px",
                    borderRadius: "15px",
                    fontFamily: "monospace",
                    color: "#ffffff",
                    border: "3px solid rgba(0,0,0,0.5)",
                    boxShadow: bought ? "0 0 20px rgba(255, 215, 0, 0.7)" : "none",
                    background: bought ? "linear-gradient(135deg, #b8860b, #ffd700)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)"),
                }
            },
        },
        71: {
            title: "This changes everything...",
            description() {
                const b = getRcBulkAmount()
                return `You can now draw cards in bulk. Nice reference, right? It's based on the square root of refine points.<br>Currently: ${formatWhole(b)}x${b.gt(1000) ? " (softcapped)" : ""}`
            },

            cost: new Decimal(1),
            unlocked() { return typeof hasRmfMilestone === "function" && hasRmfMilestone(4) },
            currencyDisplayName: "re-re-merge points", currencyInternalName: "reReMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reReMergePoints.gte(this.cost) },
            pay() {},
            style() {
                const bought = hasUpgrade("rmg", 71)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #54168a, #b381d0)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        72: {
            title: "Here we go again with the inflation...",
            description: "Improves bulk's root from 2 to 1.5.",
            cost: new Decimal(2),
            branches:[71],
            unlocked() { return hasUpgrade("rmg", 71) },
            currencyDisplayName: "re-re-merge points", currencyInternalName: "reReMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reReMergePoints.gte(this.cost) },
            pay() {},
            style() {
                const bought = hasUpgrade("rmg", 72)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #54168a, #b381d0)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        73: {
            title: "Another type of upgrade already!",
            description: "Improves bulk's root from 1.5 to 1.25.",
            cost: new Decimal(4),
            branches:[72],
            unlocked() { return hasUpgrade("rmg", 72) },
            currencyDisplayName: "re-re-merge points", currencyInternalName: "reReMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reReMergePoints.gte(this.cost) },
            pay() {},
            style() {
                const bought = hasUpgrade("rmg", 73)
                return { width: "200px", minHeight: "115px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", background: bought ? "linear-gradient(135deg, #54168a, #b381d0)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        81: {
            title: "This is fine.",
            description: "Removes the bulk's root and x2 bulk.",
            cost: new Decimal(8),
            branches:[73],
            unlocked() { return hasUpgrade("rmg", 73) },
            currencyDisplayName: "re-re-merge points", currencyInternalName: "reReMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reReMergePoints.gte(this.cost) },
            pay() {},
            style() {
                const bought = hasUpgrade("rmg", 81)
                return { width: "260px", minHeight: "115px", margin: "35px 10px 10px 10px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", boxShadow: bought ? "0 0 18px rgba(179,129,208,0.75)" : "none", background: bought ? "linear-gradient(135deg, #54168a, #b381d0)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        91: {
            title: "I just witnessed a crime",
            description: "Automatically Re-merge when gain is >10.",
            cost: new Decimal(16),
            branches:[81],
            unlocked() { return hasUpgrade("rmg", 81) },
            currencyDisplayName: "re-re-merge points", currencyInternalName: "reReMergePoints", currencyLayer: "rmg",
            canAfford() { return player.rmg.reReMergePoints.gte(this.cost) },
            pay() {},
            style() {
                const bought = hasUpgrade("rmg", 91)
                return { width: "260px", minHeight: "115px", margin: "35px 10px 10px 10px", borderRadius: "15px", fontFamily: "monospace", color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", boxShadow: bought ? "0 0 18px rgba(179,129,208,0.75)" : "none", background: bought ? "linear-gradient(135deg, #54168a, #b381d0)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
    },
    clickables: {
        11: {
            title() {
                const startLevel = 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + (hasUpgrade("rr", 23) ? 2 : 0) + (hasUpgrade("rmg", 33) ? 3 : 0) + (hasUpgrade("rmg", 52) ? 2 : 0) + (typeof isRcActive === "function" && isRcActive(201) ? (2 + Math.floor(getRcLevel(201) / 2)) : 0)
                const spawnInfo = getRarityInfo(startLevel)

                if (player.rmg.spawnCooldown.gt(0)) return `Spawning... (${formatSimple(player.rmg.spawnCooldown, 1)}s)`
                return `Spawn ${spawnInfo.label}`
            },
            unlocked() { return typeof isRmgGridReplaced !== "function" || !isRmgGridReplaced() },
            canClick() {
                if (typeof isRmgGridReplaced === "function" && isRmgGridReplaced()) return false
                if (player.rmg.spawnCooldown.gt(0)) return false
                const sz = typeof getRmgGridSize === "function" ? getRmgGridSize() : 4
                for (let r = 1; r <= sz; r++) {
                    for (let c = 1; c <= sz; c++) {
                        if (getGridData("rmg", r * 100 + c) === 0) return true
                    }
                }
                return false
            },
            onClick() {
                const startLevel = getRmgBaseSpawnLevel()
                const cooldown = getRmgSpawnCooldown()
                const sz = typeof getRmgGridSize === "function" ? getRmgGridSize() : 4
                let spawnsLeft = hasUpgrade("rr", 21) ? 2 : 1
                let spawnedAny = false
                for (let r = 1; r <= sz && spawnsLeft > 0; r++) {
                    for (let c = 1; c <= sz && spawnsLeft > 0; c++) {
                        const id = r * 100 + c
                        if (getGridData("rmg", id) === 0) {
                            setGridData("rmg", id, startLevel)
                            spawnsLeft--
                            spawnedAny = true
                        }
                    }
                }
                if (spawnedAny) player.rmg.spawnCooldown = cooldown
            },
            style() {
                const maxCd = getRmgSpawnCooldown()
                const pct = maxCd.gt(0) ? Math.max(0, Math.min(100, (1 - player.rmg.spawnCooldown.div(maxCd).toNumber()) * 100)) : 100
                const ready = this.canClick()
                return {
                    width: "260px",
                    minHeight: "52px",
                    borderRadius: "15px",
                    background: ready
                        ? "linear-gradient(135deg, #2ec4b6 0%, #1b9aaa 100%)"
                        : `linear-gradient(90deg, #1b4332 ${pct}%, rgba(0,0,0,0.55) ${pct}%)`,
                    color: "#ffffff",
                    textShadow: "0 1px 3px rgba(0,0,0,0.9)",
                    fontFamily: "monospace",
                    fontSize: "15px",
                    fontWeight: "bold",
                    border: ready ? "2px solid #90e0ef" : "2px solid #495057",
                    boxShadow: ready ? "0 0 14px rgba(46, 196, 182, 0.5)" : "none",
                }
            },
        },
        101: {
            title() { return !player.rmg.rmgReqs[0] ? "1e1e6 Points" : "THE" },
            canClick() { return !player.rmg.rmgReqs[0] && player.points.gte("1e1000000") },
            unlocked() { return true },
            onClick() { player.rmg.rmgReqs[0] = true },
            onHold() { clickClickable(this.layer, this.id) },
            style() {
                return { width: "110px", minHeight: "110px", margin: "8px", padding: "6px", borderRadius: "100px", backgroundColor: this.canClick() ? "#2e7d32" : "#202020", borderColor: "#000000", color: "#ffffff", fontSize: "12px" }
            },
        },
        102: {
            title() { return !player.rmg.rmgReqs[1] ? "1e10,000 IP" : "TIMEWALLS" },
            canClick() { return !player.rmg.rmgReqs[1] && player.in.infinityPoints.gte("1e10000") },
            unlocked() { return true },
            onClick() { player.rmg.rmgReqs[1] = true },
            onHold() { clickClickable(this.layer, this.id) },
            style() {
                return { width: "110px", minHeight: "110px", margin: "8px", padding: "6px", borderRadius: "100px", backgroundColor: this.canClick() ? "#2e7d32" : "#202020", borderColor: "#000000", color: "#ffffff", fontSize: "12px" }
            },
        },
        103: {
            title() { return !player.rmg.rmgReqs[2] ? "5e6 Check Back Level" : "SHALL" },
            canClick() { return !player.rmg.rmgReqs[2] && player.cb.level.gte(5e6) },
            unlocked() { return true },
            onClick() { player.rmg.rmgReqs[2] = true },
            onHold() { clickClickable(this.layer, this.id) },
            style() {
                return { width: "110px", minHeight: "110px", margin: "8px", padding: "6px", borderRadius: "100px", backgroundColor: this.canClick() ? "#2e7d32" : "#202020", borderColor: "#000000", color: "#ffffff", fontSize: "12px" }
            },
        },
        104: {
            title() { return !player.rmg.rmgReqs[3] ? "This one is free :)" : "BEGIN" },
            canClick() { return !player.rmg.rmgReqs[3] },
            unlocked() { return true },
            onClick() { player.rmg.rmgReqs[3] = true },
            onHold() { clickClickable(this.layer, this.id) },
            style() {
                return { width: "110px", minHeight: "110px", margin: "8px", padding: "6px", borderRadius: "100px", backgroundColor: this.canClick() ? "#2e7d32" : "#202020", borderColor: "#000000", color: "#ffffff", fontSize: "12px" }
            },
        },
        105: {
            title() { return "Begin." },
            canClick() { return Array.isArray(player.rmg.rmgReqs) && player.rmg.rmgReqs.every(Boolean) && !player.rmg.rmgStarted },
            unlocked() { return Array.isArray(player.rmg.rmgReqs) && player.rmg.rmgReqs.every(Boolean) },
            onClick() {
                player.rmg.rmgStarted = true
                player.subtabs["rmg"]["stuff"] = "Merging"
            },
            style() {
                return {
                    width: "180px",
                    minHeight: "50px",
                    margin: "12px",
                    borderRadius: "15px",
                    background: "linear-gradient(135deg, #7b2cbf, #c77dff)",
                    border: "3px solid rgba(0, 0, 0, 0.5)",
                    boxShadow: "0 0 15px rgba(199, 125, 255, 0.5)",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: "16px",
                    fontWeight: "bold",
                }
            },
        },
        201: {
            title() {
                if (player.rmg.mergePoints.lt(1e7)) return "Reach 10,000,000 merge points to Re-merge"
                const scText = player.rmg.reMergePointsOnReset.gt(10) ? " (softcapped)" : ""
                return `Re-merge for +${format(player.rmg.reMergePointsOnReset)} re-merge points${scText}`
            },
            canClick() { return player.rmg.mergePoints.gte(1e7) },
            unlocked() { return hasUpgrade("rmg", 41) },
            onClick() {
                player.rmg.reMergePoints = player.rmg.reMergePoints.add(player.rmg.reMergePointsOnReset)
                player.rmg.mergePoints = new Decimal(0)
                player.rmg.mergePointsPerSecond = new Decimal(0)
                player.rmg.spawnCooldown = new Decimal(0)
                player.rmg.selectedSlot = null
                player.rmg.upgrades = player.rmg.upgrades.filter(id => id === 21 || id === 41 || id >= 51)
                for (let r = 1; r <= 4; r++) {
                    for (let c = 1; c <= 4; c++) setGridData("rmg", r * 100 + c, 0)
                }
            },
            style() {
                const ready = this.canClick()
                return {
                    width: "320px",
                    minHeight: "65px",
                    borderRadius: "15px",
                    background: ready ? "linear-gradient(135deg, #860000, #ff1a1a)" : "rgba(0,0,0,0.5)",
                    border: "3px solid rgba(0,0,0,0.5)",
                    boxShadow: ready ? "0 0 18px rgba(255, 26, 26, 0.55)" : "none",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: "15px",
                }
            },
        },
        202: {
            title() {
                if (player.rmg.reReMergePoints.gte(16)) return "Re-re-merge points can't go above 16!"
                if (player.rmg.reMergePoints.lt(100)) return "Reach 100 re-merge points to Re-re-merge"
                return `Re-re-merge for +${format(player.rmg.reReMergePointsOnReset)} re-re-merge points`
            },
            canClick() { return player.rmg.reReMergePoints.lt(16) && player.rmg.reMergePoints.gte(100) },
            unlocked() { return typeof hasRmfMilestone === "function" && hasRmfMilestone(4) },
            onClick() {
                player.rmg.reReMergePoints = player.rmg.reReMergePoints.add(player.rmg.reReMergePointsOnReset)
                player.rmg.reMergePoints = new Decimal(0)
                player.rmg.reMergePointsOnReset = new Decimal(0)
                player.rmg.mergePoints = new Decimal(0)
                player.rmg.mergePointsPerSecond = new Decimal(0)
                player.rmg.spawnCooldown = new Decimal(0)
                player.rmg.selectedSlot = null
                player.rmg.upgrades = player.rmg.upgrades.filter(id => id === 21 || id === 41 || id >= 61)
                for (let r = 1; r <= 5; r++) {
                    for (let c = 1; c <= 5; c++) setGridData("rmg", r * 100 + c, 0)
                }
            },
            style() {
                const ready = this.canClick()
                return {
                    width: "320px",
                    minHeight: "65px",
                    borderRadius: "15px",
                    background: ready ? "linear-gradient(135deg, #54168a, #b381d0)" : "rgba(0,0,0,0.5)",
                    border: "3px solid rgba(0,0,0,0.5)",
                    boxShadow: ready ? "0 0 18px rgba(179, 129, 208, 0.55)" : "none",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: "15px",
                }
            },
        },
        203: {
            title() { return player.rmg.autoRemergeOn ? "Auto Re-merge: ON" : "Auto Re-merge: OFF" },
            canClick() { return true },
            unlocked() { return hasUpgrade("rmg", 91) },
            onClick() { player.rmg.autoRemergeOn = !player.rmg.autoRemergeOn },
            style() {
                return {
                    width: "240px",
                    minHeight: "42px",
                    marginTop: "8px",
                    borderRadius: "10px",
                    background: player.rmg.autoRemergeOn ? "linear-gradient(135deg, #860000, #ff1a1a)" : "#333333",
                    border: "3px solid rgba(0,0,0,0.5)",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: "13px",
                }
            },
        },
        204: {
            title() {
                if (player.rmg.reReMergePoints.lt(10)) return "Reach 10 re-re-merge points to Re³-merge"
                return `Re³-merge for +${format(player.rmg.re3MergePointsOnReset)} re³-merge points`
            },
            canClick() { return player.rmg.reReMergePoints.gte(10) },
            unlocked() { return typeof hasRmfMilestone === "function" && hasRmfMilestone(7) },
            onClick() {
                player.rmg.re3MergePoints = player.rmg.re3MergePoints.add(player.rmg.re3MergePointsOnReset)
                player.rmg.reReMergePoints = new Decimal(0)
                player.rmg.reReMergePointsOnReset = new Decimal(0)
                player.rmg.reMergePoints = new Decimal(0)
                player.rmg.reMergePointsOnReset = new Decimal(0)
                player.rmg.mergePoints = new Decimal(0)
                player.rmg.mergePointsPerSecond = new Decimal(0)
                player.rmg.spawnCooldown = new Decimal(0)
                player.rmg.selectedSlot = null
                player.rmg.climbingTier = 1
                player.rmg.climbingTimer = new Decimal(0)
                player.rmg.upgrades = player.rmg.upgrades.filter(id => id === 21 || id === 41 || id >= 61)
                for (let r = 1; r <= 5; r++) {
                    for (let c = 1; c <= 5; c++) setGridData("rmg", r * 100 + c, 0)
                }
            },
            style() {
                const ready = this.canClick()
                return {
                    width: "320px",
                    minHeight: "65px",
                    borderRadius: "15px",
                    background: ready ? "linear-gradient(135deg, #1b6e28, #3ecc53)" : "rgba(0,0,0,0.5)",
                    border: "3px solid rgba(0,0,0,0.5)",
                    boxShadow: ready ? "0 0 18px rgba(62, 204, 83, 0.55)" : "none",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: "15px",
                }
            },
        },
    },
    tabFormat: [
        ["microtabs", "stuff", { 'border-width': '0px' }],
        ["blank", "25px"],
    ],
    update(diff) {
        if (!Array.isArray(player.rmg.rmgReqs)) player.rmg.rmgReqs = [false, false, false, false]
        if (uniPaused("RM") || !player.rmg.rmgStarted) return
        if (player.rmg.spawnCooldown.gt(0)) {
            player.rmg.spawnCooldown = player.rmg.spawnCooldown.sub(diff).max(0)
        }
        const replaced = typeof isRmgGridReplaced === "function" && isRmgGridReplaced()
        const sz = typeof getRmgGridSize === "function" ? getRmgGridSize() : 4
        let highestLevel = 0, totalLevels = 0, fakeInfs = 0
        if (replaced) {
            if (!player.rmg.climbingTier || player.rmg.climbingTier < 1) player.rmg.climbingTier = 1
            if (!player.rmg.climbingTimer) player.rmg.climbingTimer = getClimbingRarityInterval()
            player.rmg.climbingTimer = player.rmg.climbingTimer.sub(diff)
            if (player.rmg.climbingTimer.lte(0)) {
                player.rmg.climbingTier += 1
                player.rmg.climbingTimer = getClimbingRarityInterval()
            }
            highestLevel = player.rmg.climbingTier
            totalLevels = player.rmg.climbingTier
        } else {
            for (let r = 1; r <= sz; r++) {
                for (let c = 1; c <= sz; c++) {
                    const lvl = getGridData("rmg", r * 100 + c)
                    if (lvl === -1) fakeInfs++
                    else if (lvl > 0) {
                        totalLevels += lvl
                        if (lvl > highestLevel) highestLevel = lvl
                    }
                }
            }
        }
        let mult = getRmgReMergeBoost()
        if (hasUpgrade("rmg", 11)) mult = mult.mul(2.5)
        if (hasUpgrade("rr", 22)) mult = mult.mul(upgradeEffect("rr", 22))
        if (typeof getRcLevel === "function") {
            if (getRcLevel(101) > 0) mult = mult.mul(1 + getRcLevel(101) * 0.25)
            if (getRcLevel(107) > 0) mult = mult.mul(1 + totalLevels * getRcLevel(107) * 0.03)
            if (getRcLevel(115) > 0) {
                let totalCommonLv = 0
                for (let cid = 101; cid <= 115; cid++) totalCommonLv += getRcLevel(cid)
                mult = mult.mul(1 + totalCommonLv * getRcLevel(115) * 0.005)
            }
            if (isRcActive(205)) mult = mult.mul(6 + getRcLevel(205) * 2)
            if (isRcActive(302)) mult = mult.mul(20 + getRcLevel(302) * 5)
            if (fakeInfs > 0) mult = mult.mul(Decimal.pow(2.5 + getRcLevel(303) * 0.5, fakeInfs))
            if (getRcLevel(505) > 0) mult = mult.mul(getSevenBoostsMult())
        }
        if (typeof getProcMult === "function") mult = mult.mul(getProcMult("merge"))
        const basePow = hasUpgrade("rmg", 31) ? 1.6 : 1.5
        player.rmg.mergePointsPerSecond = (highestLevel > 0 ? Decimal.pow(basePow, highestLevel - 1) : new Decimal(0)).mul(mult)
        player.rmg.mergePoints = player.rmg.mergePoints.add(player.rmg.mergePointsPerSecond.mul(diff))
        let rmGainMult = new Decimal((typeof getRcLevel === "function" && getRcLevel(103) > 0) ? (1 + getRcLevel(103) * 0.15) : 1)
        if (typeof getSevenBoostsMult === "function") rmGainMult = rmGainMult.mul(getSevenBoostsMult())
        rmGainMult = rmGainMult.mul(player.rmg.reReMergePoints.add(1).pow(1.25))
        let rawRmGain = player.rmg.mergePoints.gte(1e7)
            ? player.rmg.mergePoints.div(1e7).pow(0.5).mul(rmGainMult)
            : new Decimal(0)
        if (rawRmGain.gt(10)) {
            rawRmGain = rawRmGain.div(10).pow(0.35).mul(10)
        }
        player.rmg.reMergePointsOnReset = rawRmGain.floor()
        const rrmCap = hasRmfMilestone(7) ? new Decimal(1e100) : new Decimal(16)
        const rrmMult = player.rmg.re3MergePoints.add(1).pow(1.5)
        if (player.rmg.reReMergePoints.gt(rrmCap)) player.rmg.reReMergePoints = rrmCap
        const maxRrmGain = Decimal.max(0, rrmCap.sub(player.rmg.reReMergePoints))
        const rawRrmGain = player.rmg.reMergePoints.gte(100)
            ? player.rmg.reMergePoints.div(100).pow(0.5).mul(rrmMult).floor()
            : new Decimal(0)
        player.rmg.reReMergePointsOnReset = rawRrmGain.min(maxRrmGain)
        player.rmg.re3MergePointsOnReset = player.rmg.reReMergePoints.gte(10)
            ? player.rmg.reReMergePoints.div(10).pow(0.5).floor()
            : new Decimal(0)
        if (hasUpgrade("rmg", 91) && player.rmg.autoRemergeOn && player.rmg.reMergePointsOnReset.gte(10) && layers.rmg.clickables[201].canClick()) {
            layers.rmg.clickables[201].onClick()
        }
    },
    layerShown() { return true }
})