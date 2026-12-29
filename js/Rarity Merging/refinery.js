function generateProceduralRrUpgrade() {
    if (!Array.isArray(player.rr.procUpgrades)) player.rr.procUpgrades = []
    const idx = player.rr.procUpgrades.length + 1
    const randNum = Math.floor(100000 + Math.random() * 900000)
    const name = `Upgrade #${randNum}`
    const types = ["shards", "merge", "autoSpeed", "spawnSpeed"]
    const type = types[Math.floor(Math.random() * types.length)]
    const val = type === "shards" || type === "merge" ? +(1.5 + Math.random() * 2).toFixed(2) : +(0.8 + Math.random() * 0.12).toFixed(2)
    const costStr = Decimal.pow(4, idx).mul(25000).toString()
    player.rr.procUpgrades.push({ id: idx, name, type, val, cost: costStr, bought: false })
}

function getProcMult(type) {
    let m = new Decimal(1)
    if (!player.rr || !Array.isArray(player.rr.procUpgrades)) return m
    for (const u of player.rr.procUpgrades) {
        if (u.bought && u.type === type) m = m.mul(u.val)
    }
    return m
}

function getAutoMergeInterval() {
    let base = new Decimal(3)
    base = base.mul(Decimal.pow(0.8, getBuyableAmount("rr", 11)))
    base = base.mul(getProcMult("autoSpeed"))
    if (typeof getRcLevel === "function" && getRcLevel(105) > 0) base = base.mul(1 - Math.min(0.5, getRcLevel(105) * 0.02))
    if (typeof isRcActive === "function" && isRcActive(202)) base = base.div(2 + getRcLevel(202) * 0.25)
    if (typeof getSevenBoostsMult === "function") base = base.div(getSevenBoostsMult())
    return base
}

addLayer("rr", {
    name: "Rarity Automation",
    symbol: "Ra",
    universe: "RM",
    row: 2,
    position: 0,
    branches: ["rmg"],
    startData() {
        return {
            unlocked: true,
            points: new Decimal(0),
            shards: new Decimal(0),
            shardsPerSecond: new Decimal(0),
            autoSpawnOn: true,
            autoMergeOn: true,
            autoMergeCooldown: new Decimal(0),
            procUpgrades: [],
        }
    },
    nodeStyle: {
        background: "linear-gradient(135deg, #ffffff 0%, #7a7a7a 100%)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(0,0,0,0.5)",
        color: "rgba(0,0,0,0.85)",
    },
    tooltip: "Rarity Automation",
    color: "#ffffff",
    clickables: {
        11: {
            title() { return player.rr.autoSpawnOn ? "Auto-Spawn: ON" : "Auto-Spawn: OFF" },
            canClick() { return true },
            unlocked() { return hasUpgrade("rr", 11) },
            onClick() { player.rr.autoSpawnOn = !player.rr.autoSpawnOn },
            style() {
                return { width: "180px", minHeight: "45px", margin: "5px", borderRadius: "10px", background: player.rr.autoSpawnOn ? "linear-gradient(135deg, #1b6e28, #3ecc53)" : "#333333", color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "13px" }
            },
        },
        12: {
            title() { return player.rr.autoMergeOn ? "Auto-Merge: ON" : "Auto-Merge: OFF" },
            canClick() { return true },
            unlocked() { return hasUpgrade("rr", 12) },
            onClick() { player.rr.autoMergeOn = !player.rr.autoMergeOn },
            style() {
                return { width: "180px", minHeight: "45px", margin: "5px", borderRadius: "10px", background: player.rr.autoMergeOn ? "linear-gradient(135deg, #14499e, #3a86ff)" : "#333333", color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "13px" }
            },
        },
    },
    upgrades: {
        11: {
            title: "Auto-Spawner",
            description: "All you need to know is the upgrade name. It's obvious what this does.",
            cost: new Decimal(100),
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 11) ? "linear-gradient(135deg, #1b6e28, #3ecc53)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        12: {
            title: "Auto-Merger",
            description: "Slightly less obvious, but this does not merge every pair at once, it merges a random one. Happens every 3s.",
            cost: new Decimal(300),
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 12) ? "linear-gradient(135deg, #14499e, #3a86ff)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        13: {
            title: "Convenience, convenience.",
            description: "Auto-Merger merges every pair now. If that wasn't convenient enough.",
            cost: new Decimal(1000),
            unlocked() { return hasUpgrade("rr", 12) },
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 13) ? "linear-gradient(135deg, #5a189a, #9d4edd)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        21: {
            title: "Ooh hehe this is fun",
            description: "You now spawn 2 rarities at once. Basically a free extra tier, but also not at the same time.",
            cost: new Decimal(2500),
            unlocked() { return hasUpgrade("rr", 13) },
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 21) ? "linear-gradient(135deg, #b35c00, #ff9900)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        22: {
            title: "This is an automation layer, not a synergy",
            description() { return `Automation shards boost merge point gain.<br>Currently: ${format(this.effect())}x` },
            cost: new Decimal(6000),
            unlocked() { return hasUpgrade("rr", 21) },
            effect() { return player.rr.shards.add(1).pow(0.35) },
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 22) ? "linear-gradient(135deg, #8f0047, #ff1e8a)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
        23: {
            title: "The awesome rarity qol!",
            description: "+2 rarity spawn tier.",
            cost: new Decimal(15000),
            unlocked() { return hasUpgrade("rr", 22) },
            currencyDisplayName: "automation shards", currencyInternalName: "shards", currencyLayer: "rr",
            canAfford() { return player.rr.shards.gte(this.cost) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost) },
            onPurchase() {
                const minLvl = 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + 2
                for (let r = 1; r <= 4; r++) {
                    for (let c = 1; c <= 4; c++) {
                        const id = r * 100 + c
                        const cur = getGridData("rmg", id)
                        if (cur > 0 && cur < minLvl) setGridData("rmg", id, minLvl)
                    }
                }
            },
            style() {
                return { width: "215px", minHeight: "120px", margin: "6px", borderRadius: "15px", fontFamily: "monospace", color: "white", border: "3px solid rgba(0,0,0,0.5)", background: hasUpgrade("rr", 23) ? "linear-gradient(135deg, #005f73, #00d4ff)" : (this.canAfford() ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.5)") }
            },
        },
    },
    buyables: {
        11: {
            title() { return '<span style="font-size:12px">Right of course let\'s conveniently add this upgrade- erm, BUYABLE, to make auto merging faster.</span>' },
            cost(x) { return Decimal.pow(3, x).mul(75) },
            unlocked() { return hasUpgrade("rr", 12) },
            display() {
                return `Reduce Auto-Merge interval by 20% per level.<br>Currently: ${formatSimple(getAutoMergeInterval(), 2)}s<br>Level: ${formatWhole(getBuyableAmount(this.layer, this.id))}<br>Cost: ${format(this.cost())} automation shards`
            },
            canAfford() { return player.rr.shards.gte(this.cost()) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost()) },
            buy() { this.pay(); setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1)) },
            style() {
                return { width: "230px", minHeight: "110px", margin: "8px", borderRadius: "15px", background: this.canAfford() ? "linear-gradient(135deg, #404040, #8c8c8c)" : "#151515", color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "12px" }
            },
        },
        12: {
            title: "It's called impatience",
            cost(x) { return Decimal.pow(2.5, x).mul(30) },
            unlocked() { return hasUpgrade("rr", 11) },
            display() {
                return `Reduce spawn cooldown by 15% per level.<br>Currently: ${formatSimple(getRmgSpawnCooldown(), 2)}s<br>Level: ${formatWhole(getBuyableAmount(this.layer, this.id))}<br>Cost: ${format(this.cost())} automation shards`
            },
            canAfford() { return player.rr.shards.gte(this.cost()) },
            pay() { player.rr.shards = player.rr.shards.sub(this.cost()) },
            buy() { this.pay(); setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1)) },
            style() {
                return { width: "230px", minHeight: "110px", margin: "8px", borderRadius: "15px", background: this.canAfford() ? "linear-gradient(135deg, #1b6e28, #3ecc53)" : "#151515", color: "white", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "12px" }
            },
        },
    },
    microtabs: {
        stuff: {
            "Automation": {
                title() { return "Automation" },
                buttonStyle() { return { color: "white", background: "rgba(0, 0, 0, 0.5)", border: "2px solid #adb5bd", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return true },
                content: [
                    ["blank", "15px"],
                    ["raw-html", () => `You have <h2 style="color: #e9ecef; text-shadow: 0 0 10px rgba(233,236,239,0.5)">${formatSimple(player.rr.shards, 2)}</h2> automation shards <span style="opacity:0.8">(+${format(player.rr.shardsPerSecond)}/s)</span>`, { color: "white", fontSize: "20px", fontFamily: "monospace" }],
                    ["raw-html", () => `<span style="opacity:0.7; font-size:13px">Total rarity levels boost gain.</span>`, { color: "white", fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["row", [["clickable", 11], ["clickable", 12]]],
                    ["blank", "15px"],
                    ["row", [["upgrade", 11], ["upgrade", 12], ["upgrade", 13]]],
                    ["blank", "8px"],
                    ["row", [["upgrade", 21], ["upgrade", 22], ["upgrade", 23]]],
                    ["blank", "15px"],
                    ["row", [["buyable", 11], ["buyable", 12]]],
                    ["blank", "15px"],
                    ["raw-html", () => {
                        if (!Array.isArray(player.rr.procUpgrades) || player.rr.procUpgrades.length === 0) return ""
                        let html = `<div style="margin-bottom:8px; font-weight:bold; color:#00f5d4">Procedural Upgrades</div><div style="display:flex; flex-wrap:wrap; justify-content:center; max-width:740px">`
                        for (let i = 0; i < player.rr.procUpgrades.length; i++) {
                            const u = player.rr.procUpgrades[i]
                            const desc = u.type === "shards" ? `${u.val}x automation shards` : (u.type === "merge" ? `${u.val}x merge points` : (u.type === "autoSpeed" ? `${u.val}x auto-merge interval` : `${u.val}x spawn cooldown`))
                            const bg = u.bought ? "linear-gradient(135deg, #0077b6, #00f5d4)" : (player.rr.shards.gte(u.cost) ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.5)")
                            html += `<button onclick="if(!player.rr.procUpgrades[${i}].bought && player.rr.shards.gte(player.rr.procUpgrades[${i}].cost)){player.rr.shards=player.rr.shards.sub(player.rr.procUpgrades[${i}].cost);player.rr.procUpgrades[${i}].bought=true}" style="width:215px; min-height:110px; margin:6px; padding:8px; border-radius:15px; font-family:monospace; color:${u.bought ? '#000' : '#fff'}; border:3px solid rgba(0,0,0,0.5); background:${bg}; cursor:pointer"><b>${u.name}</b><br><br>${desc}<br><br>Cost: ${format(new Decimal(u.cost))} automation shards</button>`
                        }
                        return html + `</div>`
                    }, { fontFamily: "monospace" }],
                    ["blank", "25px"],
                ],
            },
        },
    },
    tabFormat: [
        ["microtabs", "stuff", { 'border-width': '0px' }],
        ["blank", "25px"],
    ],
    update(diff) {
        if (uniPaused("RM") || !hasUpgrade("rmg", 21)) return
        const replaced = typeof isRmgGridReplaced === "function" && isRmgGridReplaced()
        const sz = typeof getRmgGridSize === "function" ? getRmgGridSize() : 4
        let totalLevels = 0, filledSlots = 0
        if (replaced) {
            totalLevels = Math.max(1, player.rmg.climbingTier || 1)
        } else {
            for (let r = 1; r <= sz; r++) {
                for (let c = 1; c <= sz; c++) {
                    const val = getGridData("rmg", r * 100 + c)
                    if (val !== 0) filledSlots++
                    if (val > 0) totalLevels += val
                }
            }
        }
        let shardMult = hasUpgrade("rmg", 32) ? upgradeEffect("rmg", 32) : new Decimal(1)
        if (hasUpgrade("rmg", 51)) shardMult = shardMult.mul(3)
        if (hasUpgrade("rmg", 53)) shardMult = shardMult.mul(upgradeEffect("rmg", 53))
        if (typeof getRcLevel === "function") {
            if (getRcLevel(102) > 0) shardMult = shardMult.mul(1 + getRcLevel(102) * 0.25)
            if (getRcLevel(108) > 0) shardMult = shardMult.mul(1 + filledSlots * getRcLevel(108) * 0.05)
            if (isRcActive(206)) shardMult = shardMult.mul(6 + getRcLevel(206) * 2)
            if (getRcLevel(505) > 0) shardMult = shardMult.mul(getSevenBoostsMult())
        }
        shardMult = shardMult.mul(getProcMult("shards"))
        player.rr.shardsPerSecond = new Decimal(totalLevels).mul(0.25).mul(shardMult)
        player.rr.shards = player.rr.shards.add(player.rr.shardsPerSecond.mul(diff))
        player.rr.points = player.rr.shards

        if (!replaced && hasUpgrade("rr", 11) && player.rr.autoSpawnOn && player.rmg.spawnCooldown.lte(0) && layers.rmg.clickables[11].canClick()) {
            layers.rmg.clickables[11].onClick()
        }
        if (!replaced && hasUpgrade("rr", 12) && player.rr.autoMergeOn) {
            if (player.rr.autoMergeCooldown.gt(0)) player.rr.autoMergeCooldown = player.rr.autoMergeCooldown.sub(diff).max(0)
            if (player.rr.autoMergeCooldown.lte(0)) {
                let byLevel = {}
                for (let r = 1; r <= sz; r++) {
                    for (let c = 1; c <= sz; c++) {
                        const id = r * 100 + c, lvl = getGridData("rmg", id)
                        if (lvl > 0) {
                            if (!byLevel[lvl]) byLevel[lvl] = []
                            byLevel[lvl].push(id)
                        }
                    }
                }
                let pairs = []
                for (let lvl in byLevel) {
                    const list = byLevel[lvl]
                    for (let i = 0; i + 1 < list.length; i += 2) {
                        pairs.push([list[i], list[i + 1], Number(lvl)])
                    }
                }
                if (pairs.length > 0) {
                    const toMerge = hasUpgrade("rr", 13) ? pairs : [pairs[Math.floor(Math.random() * pairs.length)]]
                    for (const [a, b, lvl] of toMerge) {
                        setGridData("rmg", a, lvl + 1)
                        setGridData("rmg", b, 0)
                        if (player.rmg.selectedSlot === a || player.rmg.selectedSlot === b) player.rmg.selectedSlot = null
                    }
                    player.rr.autoMergeCooldown = getAutoMergeInterval()
                }
            }
        }
    },
    layerShown() { return hasUpgrade("rmg", 21) }
})