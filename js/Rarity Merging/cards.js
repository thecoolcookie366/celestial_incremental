const RC_CARDS = {
    101: { rarity: "Common", passive: true, name: "The Simple Boost 1", symbol: "Rm", desc: (lv) => `+${lv * 25}% merge points` },
    102: { rarity: "Common", passive: true, name: "The Simple Boost 2", symbol: "Ra", desc: (lv) => `+${lv * 25}% automation shards` },
    103: { rarity: "Common", passive: true, name: "The Simple Boost 3", symbol: "↻", desc: (lv) => `+${lv * 15}% re-merge points` },
    104: { rarity: "Common", passive: true, name: "The Spawn Speed-up", symbol: "»", desc: (lv) => `Spawn rarities ${Math.min(50, lv * 2)}% faster` },
    105: { rarity: "Common", passive: true, name: "The Merge Speed-up", symbol: "※", desc: (lv) => `Auto-Merge merges ${Math.min(50, lv * 2)}% faster` },
    106: { rarity: "Common", passive: true, name: "The Card Inflation", symbol: "⇄", desc: (lv) => `Draw cards ${Math.min(45, lv * 1.5)}% faster` },
    107: { rarity: "Common", passive: true, name: "The Tier Boost", symbol: "◈", desc: (lv) => `+${lv * 3}% merge points per rarity tier` },
    108: { rarity: "Common", passive: true, name: "The Slot Boost", symbol: "⊞", desc: (lv) => `+${lv * 5}% automation shards per filled slot in the rarity grid` },
    109: {
        rarity: "Common",
        passive: true,
        name: "The Re-Booster",
        symbol: "≈",
        desc: (lv) => {
            const eff = lv <= 10 ? lv : 10 + Math.pow(lv - 10, 0.35) * 2
            const exp = Math.min(4, 1.5 + eff * 0.05)
            return `Makes re-merge stronger by ^${formatSimple(exp, 2)} (${exp >= 4 ? " hardcapped" : ""})`
        },
    },
    110: { rarity: "Common", passive: true, name: "The Rare Booster", symbol: "⚄", desc: (lv) => `+${formatSimple(Math.min(15, lv * 0.3), 1)}% Rare card chances` },
    111: { rarity: "Common", passive: true, name: "The Epic Booster", symbol: "❖", desc: (lv) => `+${formatSimple(Math.min(8, lv * 0.15), 2)}% Epic card chances` },
    112: { rarity: "Common", passive: true, name: "The Celestial Boost", symbol: "✦", desc: (lv) => `${format(Decimal.pow(1.1, lv), 3)}x Celestial Points` },
    113: { rarity: "Common", passive: true, name: "The Infinity Boost", symbol: "∞", desc: (lv) => `${format(Decimal.pow(1.01, lv), 3)}x Infinity Points` },
    114: { rarity: "Common", passive: true, name: "The Singularity Boost", symbol: "●", desc: (lv) => `${formatSimple(Decimal.pow(1.001, lv), 3)}x Singularity Points` },
    115: { rarity: "Common", passive: true, name: "The Everything Card", symbol: "★", desc: (lv) => `+${lv * 0.5}% merge points per each common card` },

    201: { rarity: "Rare", name: "The \"Yup, just more tiers\"", symbol: "▲", dur: 15, cd: 60, desc: (lv) => `+${2 + Math.floor(lv / 2)} base spawn tier for 15s` },
    202: { rarity: "Rare", name: "The Speedup", symbol: "⋙", dur: 15, cd: 60, desc: (lv) => `Reduces the cooldown of auto spawn and merge by /${formatSimple(2 + lv * 0.25, 2)} for 15s` },
    203: { rarity: "Rare", name: "The Rarity Spawner", symbol: "⊠", dur: 0, cd: 45, desc: (lv) => `Spawn up to ${2 + Math.floor(lv / 2)} rarities` },
    204: { rarity: "Rare", name: "The Auto-merge Alternative", symbol: "⊕", dur: 0, cd: 5, desc: () => `Merge all rarities instantly` },
    205: { rarity: "Rare", name: "The Merge Boost", symbol: "◆", dur: 15, cd: 60, desc: (lv) => `${6 + lv * 2}x merge points for 15s` },
    206: { rarity: "Rare", name: "The Shard Boost", symbol: "✧", dur: 15, cd: 60, desc: (lv) => `${6 + lv * 2}x automation shards for 15s` },
    207: { rarity: "Rare", name: "The Duplicator", symbol: "⧉", dur: 0, cd: 60, desc: (lv) => `Duplicates ${1 + Math.floor(lv / 4)} random tile(s)` },

    301: { rarity: "Epic", name: "The Tier-up", symbol: "▲+", dur: 0, cd: 180, desc: (lv) => `Increases the tier of every rarity by +${1 + Math.floor((lv - 1) * 0.15)}.` },
    302: { rarity: "Epic", name: "The Debuff", symbol: "÷!", dur: 15, cd: 90, desc: (lv) => `Nerf re-merge's boost to rarity points, but you get ${20 + lv * 5}x rarity points.` },
    303: { rarity: "Epic", name: "The Not-So-Infinite", symbol: "∞?", dur: 0, cd: 120, desc: (lv) => `Add a new rarity to the board. It can't be removed until you re-merge. (+${formatSimple(2.5 + lv * 0.5, 1)}x/rarity)` },

    401: { rarity: "Legendary", name: "The Refiner", symbol: "Rr", dur: 0, cd: 0, desc: () => `Unlock the Rarity Refiner.` },

    501: { rarity: "Exclusive", name: "The Failsafe", symbol: "⊘", req: 50, dur: 0, cd: 0, desc: () => {
        const u = getCompoundingUses()
        return u > 0 ? `Re-merge for ${formatSimple(u * 0.01, 2)}x re-merge points.` : `Re-merge for 0 points (clears ∞? tiles).`
    }},
    502: { rarity: "Exclusive", name: "The Procedural Automator", symbol: "⌘", req: 200, dur: 0, cd: () => Math.max(21600, 86400 - getCompoundingUses()), desc: () => {
        const amt = getCompoundingUses() >= 64800 ? 2 : 1
        return `Generate ${amt} upgrade(s) in Rarity Automation.`
    }},
    503: { rarity: "Exclusive", passive: true, name: "The Awesome Convenience", symbol: "∞⇄", req: 1111, desc: () => `Automatically draw cards.` },
    504: { rarity: "Exclusive", name: "The Rigged Coin", symbol: "⊜", req: 13013, dur: 0, cd: 1403, desc: () => {
        const s = getRiggedCoinStats()
        return `There's a ${formatSimple(s.bad, 1)}% you get nothing, a ${formatSimple(s.midChance, 1)}% you get ${formatSimple(s.midMult, 1)}x, and a ${formatSimple(s.jackChance, 1)}% you get ${formatSimple(s.jackMult, 1)}x re-merge points.`
    }},
    505: { rarity: "Exclusive", passive: true, name: "The Seven Boosts", symbol: "7×", req: 142857, desc: () => `Boosts 6 stats by ${formatSimple(getSevenBoostsMult(), 2)}x and card luck by 1.77x.` },
    506: { rarity: "Exclusive", passive: true, name: "The Hardcap", symbol: "⊠!", req: 1000000, desc: () => `Disables drawing cards, but unlock Cookie, Celestial of Merging.` },
    507: { rarity: "Exclusive", name: "The Compounding Booster", symbol: "∑+", req: 2147483647, dur: 0, cd: 4271, desc: () => `Permanently upgrade Exclusive cards 1-5 (You use this card ${formatWhole(getCompoundingUses())} times!).` },
}

const RC_STYLES = {
    Common: { bg: "linear-gradient(180deg, #c2c2c2 0%, #808080 100%)", border: "#333333", text: "#000000" },
    Rare: { bg: "linear-gradient(180deg, #ffe066 0%, #d4a017 100%)", border: "#5c4300", text: "#000000" },
    Epic: { bg: "linear-gradient(180deg, #2ec4b6 0%, #1d4e89 100%)", border: "#0a1f3d", text: "#ffffff" },
    Legendary: { bg: "linear-gradient(180deg, #d90429 0%, #7209b7 100%)", border: "#2b0014", text: "#ffffff" },
    Exclusive: { bg: "linear-gradient(135deg, #ff0040 0%, #ff8c00 22%, #ffd700 42%, #00e676 62%, #00b0ff 80%, #d500f9 100%)", border: "#1a002b", text: "#ffffff" },
}

function getTotalStandardCards() {
    let total = 0
    for (const id in RC_CARDS) {
        const numId = Number(id)
        if (numId !== 401 && numId < 500) total += getRcLevel(numId)
    }
    return total
}

function getCompoundingUses() {
    return (player.rmc && player.rmc.compoundingUses) || 0
}

function getSevenBoostsMult() {
    if (getRcLevel(505) <= 0) return 1
    const u = getCompoundingUses()
    if (u >= 1000) return 777.77
    if (u >= 100) return 77.77
    if (u >= 10) return 7.77
    return 1.77
}

function getRiggedCoinStats() {
    const u = getCompoundingUses()
    const bad = Math.max(30, 90 - u * 0.5)
    const good = 100 - bad
    const jackChance = +(good * 0.15).toFixed(2)
    const midChance = +(good - jackChance).toFixed(2)
    const midMult = Math.min(15, 3 + u * 0.1)
    const jackMult = Math.min(100, 22 + u * 0.65)
    return { bad, midChance, jackChance, midMult, jackMult }
}

function checkExclusiveUnlocks() {
    if (!player.rmc || !player.rmc.levels) return ""
    const total = getTotalStandardCards()
    let msg = ""
    for (const id of [501, 502, 503, 504, 505, 506, 507]) {
        if (total >= RC_CARDS[id].req && getRcLevel(id) <= 0) {
            player.rmc.levels[id] = 1
            if (id === 506) player.rmc.unlockedCookie = true
            msg += ` + Unlocked [Exclusive] ${RC_CARDS[id].name}!`
        }
    }
    return msg
}

function getRcLevel(id) {
    return (player.rmc && player.rmc.levels && player.rmc.levels[id]) || 0
}

function isRcActive(id) {
    return player.rmc && player.rmc.active && player.rmc.active[id] && player.rmc.active[id].gt(0)
}

function getRcDrawCooldown() {
    let cd = new Decimal(Math.max(0.1, 60 - getTotalStandardCards() * 0.01))
    const lv = getRcLevel(106)
    if (lv > 0) cd = cd.mul(1 - Math.min(0.45, lv * 0.015))
    if (getRcLevel(505) > 0) cd = cd.div(getSevenBoostsMult())
    return cd.max(0.05)
}

function getRcBulkAmount() {
    if (!hasUpgrade("rmg", 71) || !player.rmf) return new Decimal(1)
    const rp = player.rmf.refinePoints || new Decimal(0)
    let bulk
    if (hasUpgrade("rmg", 81)) {
        bulk = rp.mul(2)
    } else {
        let root = 2
        if (hasUpgrade("rmg", 73)) root = 1.25
        else if (hasUpgrade("rmg", 72)) root = 1.5
        bulk = rp.pow(1 / root)
    }
    if (bulk.gt(1000)) {
        bulk = bulk.div(1000).pow(0.4).mul(1000)
    }
    return bulk.floor().max(1)
}

function triggerRcCard(id) {
    const c = RC_CARDS[id]
    const lv = getRcLevel(id)
    if (id === 203) {
        const startLevel = 1 + (hasUpgrade("rmg", 13) ? 1 : 0) + (hasUpgrade("rr", 23) ? 2 : 0) + (hasUpgrade("rmg", 33) ? 3 : 0) + (hasUpgrade("rmg", 52) ? 2 : 0)
        let left = 2 + Math.floor(lv / 2)
        for (let r = 1; r <= 4 && left > 0; r++) {
            for (let c2 = 1; c2 <= 4 && left > 0; c2++) {
                const slot = r * 100 + c2
                if (getGridData("rmg", slot) === 0) { setGridData("rmg", slot, startLevel); left-- }
            }
        }
    } else if (id === 204) {
        let byLvl = {}
        for (let r = 1; r <= 4; r++) {
            for (let c2 = 1; c2 <= 4; c2++) {
                const slot = r * 100 + c2, val = getGridData("rmg", slot)
                if (val > 0) { if (!byLvl[val]) byLvl[val] = []; byLvl[val].push(slot) }
            }
        }
        for (let val in byLvl) {
            const list = byLvl[val]
            for (let i = 0; i + 1 < list.length; i += 2) {
                setGridData("rmg", list[i], Number(val) + 1)
                setGridData("rmg", list[i + 1], 0)
            }
        }
      } else if (id === 207) {
      let clonesLeft = 1 + Math.floor(lv / 4)
      while (clonesLeft > 0) {
          let filled = [], empties = []
          for (let r = 1; r <= 4; r++) {
              for (let c2 = 1; c2 <= 4; c2++) {
                  const slot = r * 100 + c2, val = getGridData("rmg", slot)
                  if (val > 0) filled.push(val)
                  else if (val === 0) empties.push(slot)
              }
          }
          if (filled.length === 0 || empties.length === 0) break
          const pickVal = filled[Math.floor(Math.random() * filled.length)]
          const pickSlot = empties[Math.floor(Math.random() * empties.length)]
          setGridData("rmg", pickSlot, pickVal)
          clonesLeft--
      }
    } else if (id === 301) {
        const gain = 1 + Math.floor((lv - 1) * 0.15)
        for (let r = 1; r <= 4; r++) {
            for (let c2 = 1; c2 <= 4; c2++) {
                const slot = r * 100 + c2, val = getGridData("rmg", slot)
                if (val > 0) setGridData("rmg", slot, val + gain)
            }
        }
    } else if (id === 303) {
        let empties = []
        for (let r = 1; r <= 4; r++) {
            for (let c2 = 1; c2 <= 4; c2++) {
                const slot = r * 100 + c2
                if (getGridData("rmg", slot) === 0) empties.push(slot)
            }
        }
        if (empties.length > 0) {
            const pick = empties[Math.floor(Math.random() * empties.length)]
            setGridData("rmg", pick, -1)
        }
    } else if (id === 401) {
        player.rmc.unlockedRs = true
    } else if (id === 501) {
        const gainMult = getCompoundingUses() * 0.01
        if (gainMult > 0) player.rmg.reMergePoints = player.rmg.reMergePoints.add(player.rmg.reMergePointsOnReset.mul(gainMult).floor())
        player.rmg.mergePoints = new Decimal(0)
        player.rmg.mergePointsPerSecond = new Decimal(0)
        player.rmg.spawnCooldown = new Decimal(0)
        player.rmg.selectedSlot = null
        player.rmg.upgrades = player.rmg.upgrades.filter(u => u === 21 || u === 41 || u >= 51)
        for (let r = 1; r <= 4; r++) {
            for (let c2 = 1; c2 <= 4; c2++) setGridData("rmg", r * 100 + c2, 0)
        }
    } else if (id === 502) {
        const amt = getCompoundingUses() >= 64800 ? 2 : 1
        for (let i = 0; i < amt; i++) generateProceduralRrUpgrade()
    } else if (id === 504) {
        const s = getRiggedCoinStats()
        const roll = Math.random() * 100
        let mult = 0
        if (roll >= s.bad + s.midChance) mult = s.jackMult
        else if (roll >= s.bad) mult = s.midMult
        if (mult > 0) player.rmg.reMergePoints = player.rmg.reMergePoints.add(player.rmg.reMergePointsOnReset.mul(mult).floor())
        player.rmg.mergePoints = new Decimal(0)
        player.rmg.mergePointsPerSecond = new Decimal(0)
        player.rmg.spawnCooldown = new Decimal(0)
        player.rmg.selectedSlot = null
        player.rmg.upgrades = player.rmg.upgrades.filter(u => u === 21 || u === 41 || u >= 51)
        for (let r = 1; r <= 4; r++) {
            for (let c2 = 1; c2 <= 4; c2++) setGridData("rmg", r * 100 + c2, 0)
        }
        player.rmc.lastDrawn = mult === 0 ? "The Rigged Coin landed on NOTHING (0x)!" : `The Rigged Coin hit ${formatSimple(mult, 1)}x re-merge points!`
    } else if (id === 507) {
        player.rmc.compoundingUses = getCompoundingUses() + 1
    }
    const cdVal = typeof c.cd === "function" ? c.cd() : c.cd
    if (c.dur > 0) player.rmc.active[id] = new Decimal(c.dur)
    if (cdVal > 0) player.rmc.cooldowns[id] = new Decimal(cdVal)
}

function makeRcCardClickable(id) {
    return {
        title() {
            const c = RC_CARDS[id]
            const lv = getRcLevel(id)
            if (lv <= 0) {
                if (c.req) return `<div style="opacity:0.65">???<br><span style="font-size:22px">?</span><br><span style="font-size:10px">Requires ${formatWhole(c.req)} total card levels (You have ${formatWhole(getTotalStandardCards())})</span></div>`
                return `<div style="opacity:0.45">???<br><br><span style="font-size:26px">?</span><br><br>Not obtained yet...</div>`
            }
            let status = c.passive ? `<span style="opacity:0.85"></span>` : `<b>Click to activate!</b>`
            const gridDisabled = [203, 204, 207, 301, 303].includes(id) && typeof isRmgGridReplaced === "function" && isRmgGridReplaced()
            if (gridDisabled) status = `<span style="color:#ff758f">Disabled</span>`
            else if (id === 401 && player.rmc.unlockedRs) status = `<b>You already used this card!</b>`
            else if (!c.passive) {
                const act = player.rmc.active[id], cd = player.rmc.cooldowns[id]
                if (act && act.gt(0)) status = `<b style="color:#00ff88; text-shadow:0 0 6px #000">${formatSimple(act, 1)}s left</b>`
                else if (cd && cd.gt(0)) status = `Cooldown: ${formatSimple(cd, 1)}s`
            }
            return `<div style="text-align:left; font-size:11px; font-weight:bold">Lv ${id >= 401 ? "∞" : lv}</div>
                <div style="font-size:28px; margin:4px 0">${c.symbol}</div>
                <div style="font-size:11px; font-weight:bold">${c.name}</div>
                <div style="font-size:10px; margin:4px 0">${c.desc(lv)}</div>
                <div style="font-size:10px; margin-top:4px">${status}</div>`
        },
        canClick() {
            const c = RC_CARDS[id]
            if (c.passive || getRcLevel(id) <= 0) return false
            if ([203, 204, 207, 301, 303].includes(id) && typeof isRmgGridReplaced === "function" && isRmgGridReplaced()) return false
            if (id === 401) return !player.rmc.unlockedRs
            return player.rmc.active[id].lte(0) && player.rmc.cooldowns[id].lte(0)
        },
        onClick() { triggerRcCard(id) },
        style() {
            const c = RC_CARDS[id], st = RC_STYLES[c.rarity], lv = getRcLevel(id)
            const active = isRcActive(id) || (id === 401 && player.rmc.unlockedRs)
            return {
                width: "135px", minHeight: "165px", margin: "5px", padding: "7px", borderRadius: "10px",
                background: lv > 0 ? st.bg : "rgba(0,0,0,0.5)",
                color: lv > 0 ? st.text : "#ffffff",
                border: active ? "3px solid #00ff88" : `4px solid ${lv > 0 ? st.border : "rgba(255,255,255,0.2)"}`,
                boxShadow: active ? "0 0 16px #00ff88" : (this.canClick() ? "0 0 10px rgba(255,255,255,0.45)" : "none"),
                fontFamily: "monospace",
            }
        },
    }
}

const RC_ALL_IDS = Object.keys(RC_CARDS).map(Number)
const RC_CLICKABLES = {
    11: {
        title() {
            if (getRcLevel(506) > 0 && !player.rmc.deckUncapped) return "You can't get more than 1e6 cards!"
            if (player.rmc.drawCooldown.gt(0)) return `Drawing... (${formatSimple(player.rmc.drawCooldown, 1)}s)`
            const bulk = getRcBulkAmount()
            return bulk.gt(1) ? `Draw ${formatWhole(bulk)} cards!` : "Draw a card!"
        },
        canClick() {
            if (getRcLevel(506) > 0 && !player.rmc.deckUncapped) return false
            return player.rmc.drawCooldown.lte(0)
        },
        onClick() {
            const bulkDec = getRcBulkAmount()
            const bulkNum = bulkDec.min(1e9).toNumber()
            const luckMult = getRcLevel(505) > 0 ? 1.15 : 1
            const rareChance = Math.min(30, (18 + Math.min(6, getRcLevel(110) * 0.15)) * luckMult)
            const epicChance = Math.min(10, (3 + Math.min(3, getRcLevel(111) * 0.1)) * luckMult)
            const legChance = getRcLevel(401) > 0 ? 0 : 2
            const cPool = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115]
            const rPool = [201, 202, 203, 204, 205, 206, 207]
            const ePool = [301, 302, 303]
            let lastPicked = 101

            const simDraws = Math.min(bulkNum, 500)
            const weight = Math.max(1, Math.floor(bulkNum / simDraws))
            let rem = bulkNum - simDraws * weight

            for (let i = 0; i < simDraws; i++) {
                const addAmt = weight + (i === 0 ? rem : 0)
                const r = Math.random() * 100
                let pool = cPool
                if (r < legChance && getRcLevel(401) <= 0) pool = [401]
                else if (r < legChance + epicChance) pool = ePool
                else if (r < legChance + epicChance + rareChance) pool = rPool
                const picked = pool[Math.floor(Math.random() * pool.length)]
                if (picked === 401) {
                    player.rmc.levels[401] = 1
                    player.rmc.levels[101] = (player.rmc.levels[101] || 0) + (addAmt - 1)
                } else {
                    player.rmc.levels[picked] = (player.rmc.levels[picked] || 0) + addAmt
                }
                lastPicked = picked
            }

            const extra = checkExclusiveUnlocks()
            if (bulkNum > 1) {
                player.rmc.lastDrawn = `Drew ${formatWhole(bulkDec)} cards! The last one was [${RC_CARDS[lastPicked].rarity}] ${RC_CARDS[lastPicked].name} (Lv ${formatWhole(player.rmc.levels[lastPicked])})${extra}`
            } else {
                player.rmc.lastDrawn = `You got [${RC_CARDS[lastPicked].rarity}] ${RC_CARDS[lastPicked].name} (Lv ${formatWhole(player.rmc.levels[lastPicked])})${extra}`
            }
            player.rmc.drawCooldown = getRcDrawCooldown()
        },
        style() {
            const ready = this.canClick()
            return {
                width: "240px", minHeight: "50px", borderRadius: "12px",
                background: ready ? "linear-gradient(135deg, #b8860b, #ffd700)" : "rgba(0,0,0,0.5)",
                color: ready ? "#000000" : "#ffffff", fontFamily: "monospace", fontSize: "15px", fontWeight: "bold",
                border: "3px solid rgba(0,0,0,0.5)",
            }
        },
    },
}
RC_CLICKABLES[12] = {
    title() { return player.rmc.autoDrawOn ? "Auto-Draw: ON" : "Auto-Draw: OFF" },
    canClick() { return true },
    unlocked() { return getRcLevel(503) > 0 },
    onClick() { player.rmc.autoDrawOn = !player.rmc.autoDrawOn },
    style() {
        return {
            width: "180px", minHeight: "40px", marginTop: "6px", borderRadius: "10px",
            background: player.rmc.autoDrawOn ? "linear-gradient(135deg, #00b0ff, #d500f9)" : "#333333",
            color: "#ffffff", border: "3px solid rgba(0,0,0,0.5)", fontFamily: "monospace", fontSize: "13px", fontWeight: "bold",
        }
    },
}
for (const id of RC_ALL_IDS) RC_CLICKABLES[id] = makeRcCardClickable(id)

addLayer("rmc", {
    name: "Rarity Cards",
    symbol: "Rc",
    universe: "RM",
    row: 3,
    position: 0,
    branches: ["rr"],
    startData() {
        let levels = {}, active = {}, cooldowns = {}
        for (const id of RC_ALL_IDS) { levels[id] = 0; active[id] = new Decimal(0); cooldowns[id] = new Decimal(0) }
        return { unlocked: true, points: new Decimal(0), drawCooldown: new Decimal(0), lastDrawn: "", unlockedRs: false, unlockedCookie: false, deckUncapped: false, autoDrawOn: true, compoundingUses: 0, levels, active, cooldowns }
    },
    nodeStyle: { background: "linear-gradient(135deg, #ffd700 0%, #9d4edd 100%)", backgroundOrigin: "border-box", borderColor: "rgba(0,0,0,0.5)", color: "#ffffff" },
    tooltip: "Rarity Cards",
    color: "#ffd700",
    clickables: RC_CLICKABLES,
    microtabs: {
        stuff: {
            "Cards": {
                title() { return "Cards" },
                buttonStyle() { return { color: "white", background: "rgba(0,0,0,0.5)", border: "2px solid #ffd700", borderRadius: "4px", margin: "0 4px" } },
                unlocked() { return true },
                content: [
                    ["blank", "15px"],
                    ["clickable", 11],
                    ["clickable", 12],
                    ["blank", "8px"],
                    ["raw-html", () => `<span style="color:#ffd700; font-size:14px">${player.rmc.lastDrawn || "Draw cards and get cool boosts!"}</span>`, { fontFamily: "monospace" }],
                    ["blank", "15px"],
                    ["raw-html", () => `<div style="background:rgba(160,160,160,0.25); padding:6px 20px; border-radius:6px; font-weight:bold">Common</div>`, { color: "white", fontFamily: "monospace" }],
                    ["row", [["clickable", 101], ["clickable", 102], ["clickable", 103], ["clickable", 104], ["clickable", 105]]],
                    ["row", [["clickable", 106], ["clickable", 107], ["clickable", 108], ["clickable", 109], ["clickable", 110]]],
                    ["row", [["clickable", 111], ["clickable", 112], ["clickable", 113], ["clickable", 114], ["clickable", 115]]],
                    ["blank", "12px"],
                    ["raw-html", () => `<div style="background:rgba(255,215,0,0.25); padding:6px 20px; border-radius:6px; font-weight:bold; color:#ffe066">Rare</div>`, { color: "white", fontFamily: "monospace" }],
                    ["row", [["clickable", 201], ["clickable", 202], ["clickable", 203], ["clickable", 204]]],
                    ["row", [["clickable", 205], ["clickable", 206], ["clickable", 207]]],
                    ["blank", "12px"],
                    ["raw-html", () => `<div style="background:rgba(46,196,182,0.25); padding:6px 20px; border-radius:6px; font-weight:bold; color:#80ffea">Epic</div>`, { color: "white", fontFamily: "monospace" }],
                    ["row", [["clickable", 301], ["clickable", 302], ["clickable", 303]]],
                    ["blank", "12px"],
                    ["raw-html", () => `<div style="background:rgba(217,4,41,0.3); padding:6px 20px; border-radius:6px; font-weight:bold; color:#ff758f">Legendary</div>`, { color: "white", fontFamily: "monospace" }],
                    ["row", [["clickable", 401]]],
                    ["blank", "12px"],
                    ["raw-html", () => `<div style="background:linear-gradient(90deg, rgba(255,0,64,0.35), rgba(255,215,0,0.35), rgba(0,230,118,0.35), rgba(0,176,255,0.35), rgba(213,0,249,0.35)); padding:6px 20px; border-radius:6px; font-weight:bold; color:#ffffff">Exclusive</div>`, { color: "white", fontFamily: "monospace" }],
                    ["row", [["clickable", 501], ["clickable", 502], ["clickable", 503], ["clickable", 504]]],
                    ["row", [["clickable", 505], ["clickable", 506], ["clickable", 507]]],
                    ["blank", "25px"],
                ],
            },
        },
    },
    tabFormat: [["microtabs", "stuff", { 'border-width': '0px' }], ["blank", "25px"]],
    update(diff) {
        if (uniPaused("RM") || !hasUpgrade("rmg", 61)) return
        checkExclusiveUnlocks()
        if (player.rmc.drawCooldown.gt(0)) player.rmc.drawCooldown = player.rmc.drawCooldown.sub(diff).max(0)
        if (getRcLevel(503) > 0 && player.rmc.autoDrawOn && layers.rmc.clickables[11].canClick()) {
            layers.rmc.clickables[11].onClick()
        }
        for (const id of RC_ALL_IDS) {
            if (player.rmc.active[id] && player.rmc.active[id].gt(0)) player.rmc.active[id] = player.rmc.active[id].sub(diff).max(0)
            if (player.rmc.cooldowns[id] && player.rmc.cooldowns[id].gt(0)) player.rmc.cooldowns[id] = player.rmc.cooldowns[id].sub(diff).max(0)
        }
    },
    layerShown() { return hasUpgrade("rmg", 61) },
})