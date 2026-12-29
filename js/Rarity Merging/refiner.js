function hasRmfMilestone(id) {
    return typeof hasMilestone === "function" && player.rmf && hasMilestone("rmf", id)
}

function getRmgGridSize() {
    return hasRmfMilestone(3) ? 5 : 4
}

function isRmgGridReplaced() {
    return hasRmfMilestone(5)
}

function getClimbingRarityInterval() {
    const startLevel = getRmgBaseSpawnLevel()
    const tier = Math.max(1, (player.rmg && player.rmg.climbingTier) || 1)
    const expBase = hasRmfMilestone(6) ? 1.012 : 1.04
    let baseTime = new Decimal(2).mul(Decimal.pow(expBase, tier - 1)).div(Math.max(1, startLevel))
    if (hasRmfMilestone(6)) baseTime = baseTime.div(3)
    if (typeof getRcLevel === "function" && getRcLevel(104) > 0) baseTime = baseTime.mul(1 - Math.min(0.5, getRcLevel(104) * 0.02))
    if (typeof isRcActive === "function" && isRcActive(202)) baseTime = baseTime.div(2 + getRcLevel(202) * 0.25)
    if (typeof getSevenBoostsMult === "function") baseTime = baseTime.div(getSevenBoostsMult())
    if (typeof getProcMult === "function") baseTime = baseTime.mul(getProcMult("spawnSpeed"))
    return baseTime.max(0.05)
}

addLayer("rmf", {
    name: "Rarity Refiner",
    symbol: "Rr",
    universe: "RM",
    row: 3,
    position: 1,
    branches: ["rmc"],
    startData() {
        return {
            unlocked: true,
            points: new Decimal(0),
            refinePoints: new Decimal(0),
            refinePointsOnReset: new Decimal(0),
            autoRmgOn: true,
            autoRrOn: true,
            autoRefineOn: true,
        }
    },
    nodeStyle: {
        background: "linear-gradient(135deg, #00f5d4 0%, #3a86ff 50%, #8338ec 100%)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(0,0,0,0.5)",
        color: "#ffffff",
    },
    tooltip: "Rarity Refiner",
    color: "#00f5d4",
    clickables: {
        11: {
            title() {
                if (!player.rmg || player.rmg.reMergePoints.lte(0)) return "Get Re-merge points to Refine, come on!"
                return `Refine previous progress for +${formatSimple(player.rmf.refinePointsOnReset, 2)} refine points`
            },
            canClick() {
                return Boolean(player.rmg && player.rmg.reMergePoints && player.rmg.reMergePoints.gt(0) && player.rmf.refinePointsOnReset.gt(0))
            },
            onClick() {
                const gain = player.rmf.refinePointsOnReset
                if (!gain || gain.lte(0)) return
                player.rmf.refinePoints = player.rmf.refinePoints.add(gain)
                player.rmf.points = player.rmf.refinePoints

                player.rmg.mergePoints = new Decimal(0)
                player.rmg.mergePointsPerSecond = new Decimal(0)
                player.rmg.reMergePoints = new Decimal(0)
                player.rmg.reMergePointsOnReset = new Decimal(0)
                player.rmg.spawnCooldown = new Decimal(0)
                player.rmg.selectedSlot = null
                player.rmg.climbingTier = 1
                player.rmg.climbingTimer = new Decimal(0)
                player.rmg.upgrades = player.rmg.upgrades.filter(id => id === 21 || id === 41 || id >= 61)
                for (let r = 1; r <= 5; r++) {
                    for (let c = 1; c <= 5; c++) setGridData("rmg", r * 100 + c, 0)
                }

                if (player.rr) {
                    player.rr.points = new Decimal(0)
                    player.rr.shards = new Decimal(0)
                    player.rr.shardsPerSecond = new Decimal(0)
                    player.rr.autoMergeCooldown = new Decimal(0)
                    player.rr.upgrades = []
                    player.rr.buyables[11] = new Decimal(0)
                    player.rr.buyables[12] = new Decimal(0)
                }
            },
            style() {
                const ready = this.canClick()
                return {
                    width: "360px",
                    minHeight: "65px",
                    borderRadius: "15px",
                    background: ready ? "linear-gradient(135deg, #0077b6, #00f5d4)" : "rgba(0,0,0,0.5)",
                    border: "3px solid rgba(0,0,0,0.5)",
                    boxShadow: ready ? "0 0 18px rgba(0, 245, 212, 0.55)" : "none",
                    color: ready ? "#000000" : "#ffffff",
                    fontWeight: "bold",
                    fontFamily: "monospace",
                    fontSize: "14px",
                }
            },
        },
        12: {
            title() { return player.rmf.autoRmgOn ? "Auto-Buy Rarity Merging Upgrades: ON" : "Auto-Buy Rarity Merging Upgrades: OFF" },
            canClick() { return true },
            unlocked() { return hasRmfMilestone(1) },
            onClick() { player.rmf.autoRmgOn = !player.rmf.autoRmgOn },
            style() {
                return {
                    width: "210px", minHeight: "42px", margin: "5px", borderRadius: "10px",
                    background: player.rmf.autoRmgOn ? "linear-gradient(135deg, #1b6e28, #3ecc53)" : "#333333",
                    color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "12px",
                }
            },
        },
        13: {
            title() { return player.rmf.autoRrOn ? "Auto-Buy Rarity Automation Upgrades: ON" : "Auto-Buy Rarity Automation Upgrades: OFF" },
            canClick() { return true },
            unlocked() { return hasRmfMilestone(2) },
            onClick() { player.rmf.autoRrOn = !player.rmf.autoRrOn },
            style() {
                return {
                    width: "210px", minHeight: "42px", margin: "5px", borderRadius: "10px",
                    background: player.rmf.autoRrOn ? "linear-gradient(135deg, #14499e, #3a86ff)" : "#333333",
                    color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "12px",
                }
            },
        },
        14: {
            title() { return player.rmf.autoRefineOn ? "Passive Refine: ON" : "Passive Refine: OFF" },
            canClick() { return true },
            unlocked() { return hasRmfMilestone(8) },
            onClick() { player.rmf.autoRefineOn = !player.rmf.autoRefineOn },
            style() {
                return {
                    width: "210px", minHeight: "42px", margin: "5px", borderRadius: "10px",
                    background: player.rmf.autoRefineOn ? "linear-gradient(135deg, #0077b6, #00f5d4)" : "#333333",
                    color: player.rmf.autoRefineOn ? "#000" : "#fff", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "12px", fontWeight: "bold",
                }
            },
        },
    },
    milestones: {
        1: {
            requirementDescription: "1 refine point",
            effectDescription: "Automatically buy Rarity Merging upgrades.",
            done() { return player.rmf.refinePoints.gte(1) },
            style() {
                const d = hasMilestone("rmf", 1)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        2: {
            requirementDescription: "2 refine points",
            effectDescription: "Automatically buy Rarity Automation upgrades and buyables.",
            done() { return player.rmf.refinePoints.gte(2) },
            style() {
                const d = hasMilestone("rmf", 2)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        3: {
            requirementDescription: "3 refine points",
            effectDescription: "Rarity Merging grid size increases from 4x4 to 5x5.",
            done() { return player.rmf.refinePoints.gte(3) },
            style() {
                const d = hasMilestone("rmf", 3)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        4: {
            requirementDescription: "5 refine points",
            effectDescription: "Unlock Re-re-merging.",
            done() { return player.rmf.refinePoints.gte(5) },
            style() {
                const d = hasMilestone("rmf", 4)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        5: {
            requirementDescription: "10 refine points",
            effectDescription: "Replaces the grid with a climbing rarity. Disable grid-based cards and features.",
            done() { return player.rmf.refinePoints.gte(10) },
            style() {
                const d = hasMilestone("rmf", 5)
                return { width: "520px", minHeight: "85px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #ffbe0b, #ff006e)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        6: {
            requirementDescription: "20 refine points",
            effectDescription: "The climbing rarity grows 3x faster and slows down much slower.",
            done() { return player.rmf.refinePoints.gte(20) },
            style() {
                const d = hasMilestone("rmf", 6)
                return { width: "520px", minHeight: "75px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        7: {
            requirementDescription: "50 refine points",
            effectDescription: "Unlock Re³-merging.",
            done() { return player.rmf.refinePoints.gte(50) },
            style() {
                const d = hasMilestone("rmf", 7)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
        8: {
            requirementDescription: "100 refine points",
            effectDescription: "Get 25% of your refine points on reset per second.",
            done() { return player.rmf.refinePoints.gte(100) },
            style() {
                const d = hasMilestone("rmf", 8)
                return { width: "520px", minHeight: "70px", margin: "6px", borderRadius: "12px", fontFamily: "monospace", color: d ? "#000" : "#fff", background: d ? "linear-gradient(135deg, #00b4d8, #00f5d4)" : "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.35)" }
            },
        },
    },
    microtabs: {
        stuff: {
            "Refiner": {
                title() { return "Refiner" },
                buttonStyle() { return { color: "white", background: "rgba(0,0,0,0.5)", border: "2px solid #00f5d4", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return true },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #00f5d4; text-shadow: 0 0 10px rgba(0,245,212,0.5)">${formatSimple(player.rmf.refinePoints, 2)}</h2> refine points`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => `<span style="opacity:0.75; font-size:13px">Based on log10(re-merge points + 1)</span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["clickable", 11],
                    ["blank", "10px"],
                    ["row", [["clickable", 12], ["clickable", 13], ["clickable", 14]]],
                    ["blank", "20px"],
                    ["milestone", 1],
                    ["milestone", 2],
                    ["milestone", 3],
                    ["milestone", 4],
                    ["milestone", 5],
                    ["milestone", 6],
                    ["milestone", 7],
                    ["milestone", 8],
                    ["blank", "25px"],
                ],
            },
        },
    },
    tabFormat: [["microtabs", "stuff", { 'border-width': '0px' }], ["blank", "25px"]],
    update(diff) {
        if (uniPaused("RM") || !(player.rmc && player.rmc.unlockedRs)) return
        const rmPts = (player.rmg && player.rmg.reMergePoints && player.rmg.reMergePoints.gt(0))
            ? player.rmg.reMergePoints
            : new Decimal(0)
        player.rmf.refinePointsOnReset = rmPts.add(1).log10()
        if (hasRmfMilestone(8) && player.rmf.autoRefineOn && player.rmf.refinePointsOnReset.gt(0)) {
            player.rmf.refinePoints = player.rmf.refinePoints.add(player.rmf.refinePointsOnReset.mul(0.25 * diff))
        }
        player.rmf.points = player.rmf.refinePoints

        if (hasRmfMilestone(1) && player.rmf.autoRmgOn && player.rmg && player.rmg.rmgStarted) {
            const rmgUpgIds = [11, 12, 13, 21, 31, 32, 33, 41, 51, 52, 53, 61]
            for (const uid of rmgUpgIds) {
                if (!hasUpgrade("rmg", uid) && layers.rmg.upgrades[uid]) {
                    const u = layers.rmg.upgrades[uid]
                    if (u.unlocked !== false && u.canAfford()) buyUpgrade("rmg", uid)
                }
            }
        }

        if (hasRmfMilestone(2) && player.rmf.autoRrOn && hasUpgrade("rmg", 21) && player.rr) {
            const rrUpgIds = [11, 12, 13, 21, 22, 23]
            for (const uid of rrUpgIds) {
                if (!hasUpgrade("rr", uid) && layers.rr.upgrades[uid]) {
                    const u = layers.rr.upgrades[uid]
                    if (u.unlocked !== false && u.canAfford()) buyUpgrade("rr", uid)
                }
            }
            const rrBuyIds = [11, 12]
            for (const bid of rrBuyIds) {
                const b = layers.rr.buyables[bid]
                if (b && b.unlocked !== false && b.canAfford()) b.buy()
            }
        }
    },
    layerShown() { return Boolean(player.rmc && player.rmc.unlockedRs) },
})