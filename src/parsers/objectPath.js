export function readPath(source, paths) {
    for (const path of paths) {
        const value = path.split(".").reduce((cursor, key) => {
            if (cursor && typeof cursor === "object" && key in cursor) {
                return cursor[key];
            }
            return undefined;
        }, source);
        if (value !== undefined && value !== null && value !== "") {
            return value;
        }
    }
    return undefined;
}
function asString(value, fallback = "") {
    if (typeof value === "string")
        return value;
    if (typeof value === "number" || typeof value === "boolean")
        return String(value);
    return fallback;
}
function asNumber(value) {
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
}
export function firstString(source, paths, fallback = "") {
    return asString(readPath(source, paths), fallback);
}
export function firstNumber(source, paths) {
    return asNumber(readPath(source, paths));
}
function truthyFromValue(value) {
    if (value === true)
        return true;
    if (typeof value === "number")
        return value > 0;
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        return ["true", "1", "yes", "y", "member", "vip", "guard", "star"].includes(normalized);
    }
    if (Array.isArray(value))
        return value.length > 0;
    if (value && typeof value === "object")
        return Object.keys(value).length > 0;
    return false;
}
export function firstTruthy(source, paths) {
    return paths.some((path) => truthyFromValue(readPath(source, [path])));
}
export function containsText(source, terms) {
    const lowerTerms = terms.map((term) => term.toLowerCase());
    const seen = new Set();
    function visit(value, trail) {
        if (value === undefined || value === null || seen.has(value))
            return false;
        if (typeof value === "object")
            seen.add(value);
        const trailText = trail.join(".").toLowerCase();
        const valueText = typeof value === "string" || typeof value === "number" || typeof value === "boolean"
            ? String(value).toLowerCase()
            : "";
        if (lowerTerms.some((term) => trailText.includes(term) || valueText.includes(term)))
            return true;
        if (Array.isArray(value)) {
            return value.some((item, index) => visit(item, [...trail, String(index)]));
        }
        if (value && typeof value === "object") {
            return Object.entries(value).some(([key, nested]) => visit(nested, [...trail, key]));
        }
        return false;
    }
    return visit(source, []);
}
export function collectStringsByKey(source, keyNames, keyTrailMustInclude) {
    const keys = keyNames.map((key) => key.toLowerCase());
    const trailTerms = keyTrailMustInclude?.map((term) => term.toLowerCase()) ?? [];
    const seen = new Set();
    const values = [];
    function visit(value, trail) {
        if (value === undefined || value === null || seen.has(value))
            return;
        if (typeof value === "object")
            seen.add(value);
        if (Array.isArray(value)) {
            value.forEach((item, index) => visit(item, [...trail, String(index)]));
            return;
        }
        if (value && typeof value === "object") {
            for (const [key, nested] of Object.entries(value)) {
                const loweredKey = key.toLowerCase();
                const loweredTrail = [...trail, key].join(".").toLowerCase();
                const trailMatches = trailTerms.length === 0 || trailTerms.some((term) => loweredTrail.includes(term));
                if (keys.includes(loweredKey) && trailMatches) {
                    const stringValue = asString(nested);
                    if (stringValue)
                        values.push(stringValue);
                }
                visit(nested, [...trail, key]);
            }
        }
    }
    visit(source, []);
    return values;
}
export function findFirstStringByKey(source, keyNames, keyTrailMustInclude) {
    const keys = keyNames.map((key) => key.toLowerCase());
    const trailTerms = keyTrailMustInclude?.map((term) => term.toLowerCase()) ?? [];
    const seen = new Set();
    function visit(value, trail) {
        if (!value || typeof value !== "object" || seen.has(value))
            return undefined;
        seen.add(value);
        if (Array.isArray(value)) {
            for (let index = 0; index < value.length; index += 1) {
                const found = visit(value[index], [...trail, String(index)]);
                if (found)
                    return found;
            }
            return undefined;
        }
        for (const [key, nested] of Object.entries(value)) {
            const loweredKey = key.toLowerCase();
            const loweredTrail = [...trail, key].join(".").toLowerCase();
            const trailMatches = trailTerms.length === 0 || trailTerms.some((term) => loweredTrail.includes(term));
            if (keys.includes(loweredKey) && trailMatches) {
                const stringValue = asString(nested);
                if (stringValue)
                    return stringValue;
            }
            const found = visit(nested, [...trail, key]);
            if (found)
                return found;
        }
        return undefined;
    }
    return visit(source, []) ?? "";
}
function urlFromValue(value) {
    if (typeof value === "string") {
        return /^https?:\/\//u.test(value) ? value : undefined;
    }
    if (Array.isArray(value)) {
        for (const item of value) {
            const url = urlFromValue(item);
            if (url)
                return url;
        }
        return undefined;
    }
    if (value && typeof value === "object") {
        const record = value;
        for (const key of ["urlList", "url_list", "urls", "url", "uri"]) {
            const url = urlFromValue(record[key]);
            if (url)
                return url;
        }
    }
    return undefined;
}
export function firstUrl(source, paths) {
    for (const path of paths) {
        const url = urlFromValue(readPath(source, path.split(".").filter(Boolean).length ? [path] : []));
        if (url)
            return url;
    }
    return undefined;
}
export function findFirstUrlByKey(source, keyTerms) {
    const terms = keyTerms.map((term) => term.toLowerCase());
    const seen = new Set();
    function visit(value, keyTrail) {
        if (!value || typeof value !== "object") {
            const trail = keyTrail.join(".").toLowerCase();
            return terms.some((term) => trail.includes(term)) ? urlFromValue(value) : undefined;
        }
        if (seen.has(value))
            return undefined;
        seen.add(value);
        const trail = keyTrail.join(".").toLowerCase();
        if (terms.some((term) => trail.includes(term))) {
            const direct = urlFromValue(value);
            if (direct)
                return direct;
        }
        if (Array.isArray(value)) {
            for (let index = 0; index < value.length; index += 1) {
                const found = visit(value[index], [...keyTrail, String(index)]);
                if (found)
                    return found;
            }
            return undefined;
        }
        for (const [key, nested] of Object.entries(value)) {
            const found = visit(nested, [...keyTrail, key]);
            if (found)
                return found;
        }
        return undefined;
    }
    return visit(source, []);
}
