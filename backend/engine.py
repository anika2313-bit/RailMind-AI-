from copy import deepcopy

WEIGHT = {"Express": 1.25, "Passenger": 1.1, "Freight": 0.85, "Normal": 1.0}

def status(delay):
    if delay <= 2: return "On Time"
    if delay <= 10: return "Minor Delay"
    if delay <= 20: return "Delayed"
    return "Critical"

def simulate(trains, train_id, extra_delay, scenario="delay"):
    data = deepcopy(trains)
    target = next((t for t in data if t["id"] == train_id), None)
    if not target:
        raise ValueError("Train not found")

    if scenario == "signal":
        extra_delay = max(extra_delay, 7)
    elif scenario == "platform":
        extra_delay = max(extra_delay, 5)
    elif scenario == "weather":
        extra_delay = max(extra_delay, 12)

    target["delay"] += extra_delay
    target["status"] = status(target["delay"])

    affected = {target["section"]}
    ripple = []
    for t in data:
        if t["id"] == target["id"]:
            continue
        same_section = t["section"] == target["section"]
        connected = t["origin"] == target["destination"] or t["destination"] == target["origin"]
        if same_section or connected:
            add = max(2, round(extra_delay * (0.35 if same_section else 0.22)))
            t["delay"] += add
            t["status"] = status(t["delay"])
            affected.add(t["section"])
            ripple.append({"train_id": t["id"], "added_delay": add, "reason": "connected traffic dependency"})

    impact = min(100, round(target["delay"] * WEIGHT.get(target["priority"], 1)))
    conflicts = []
    for section in sorted(affected):
        group = [t for t in data if t["section"] == section and t["delay"] >= 10]
        if len(group) >= 2:
            conflicts.append({
                "section": section,
                "severity": "HIGH",
                "trains": [t["id"] for t in group],
                "message": "Two or more delayed movements compete for the same controlled section."
            })
        elif len(group) == 1:
            conflicts.append({
                "section": section,
                "severity": "MEDIUM",
                "trains": [group[0]["id"]],
                "message": "Delayed movement may propagate into the next control window."
            })

    if impact >= 70 or any(c["severity"] == "HIGH" for c in conflicts):
        action = "Hold the lower-priority movement and resequence the crossing at the next control point."
        why = "The predicted ripple reaches a high-impact zone and creates a sequencing conflict."
        confidence = 91
    elif impact >= 40:
        action = "Adjust the next signal window and protect the conflicting path."
        why = "The network is still recoverable, but the delay is likely to propagate."
        confidence = 84
    else:
        action = "Maintain the current plan and monitor the section."
        why = "The predicted network impact remains low."
        confidence = 94

    return {
        "trains": data,
        "affected_sections": sorted(affected),
        "ripple": ripple,
        "conflicts": conflicts,
        "affected_train": target,
        "recommendation": {
            "train_id": target["id"],
            "action": action,
            "why": why,
            "impact_score": impact,
            "confidence": confidence,
            "affected_sections": sorted(affected)
        }
    }
