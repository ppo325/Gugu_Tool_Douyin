import Store from "electron-store";
import { runtimeDataPath } from "../appPaths.js";
const store = new Store({
    name: "gugu-gift-icons",
    cwd: runtimeDataPath(),
    defaults: {
        icons: {}
    }
});
function normalizeKey(value) {
    return value?.trim().toLowerCase().replace(/\s+/gu, "") ?? "";
}
function isGiftIconEntry(message) {
    return "url" in message;
}
function giftKeys(message) {
    const giftId = isGiftIconEntry(message) ? message.id : message.giftId;
    const giftName = isGiftIconEntry(message) ? message.name : message.giftName;
    return [normalizeKey(giftId), normalizeKey(giftName)].filter(Boolean);
}
export class GiftIconLibrary {
    reset() {
        store.clear();
    }
    learnFromMessage(message) {
        if (!message.giftName || !message.giftImageUrl)
            return;
        if (!isUsableGiftIcon(message))
            return;
        this.saveEntry({
            id: message.giftId,
            name: message.giftName,
            url: message.giftImageUrl,
            source: "live",
            updatedAt: Date.now()
        });
    }
    enrich(message) {
        if (message.type !== "gift")
            return message;
        if (message.giftImageUrl) {
            return isUsableGiftIcon(message) ? message : { ...message, giftImageUrl: undefined };
        }
        const entry = this.find(message);
        if (!entry)
            return message;
        const enriched = { ...message, giftImageUrl: entry.url };
        return isUsableGiftIcon(enriched) ? enriched : message;
    }
    find(message) {
        const icons = store.get("icons");
        for (const key of giftKeys(message)) {
            const entry = icons[key];
            if (entry)
                return entry;
        }
        return undefined;
    }
    saveEntry(entry) {
        const icons = store.get("icons");
        const keys = giftKeys(entry);
        // A combo can send hundreds of identical icons. Persist only actual changes.
        if (keys.every(key => {
            const previous = icons[key];
            return previous && previous.id === entry.id && previous.name === entry.name && previous.url === entry.url && previous.source === entry.source;
        })) return;
        for (const key of keys) {
            icons[key] = entry;
        }
        store.set("icons", icons);
    }
}
function sameUrl(a, b) {
    return Boolean(a && b && a === b);
}
function isUsableGiftIcon(message) {
    return !sameUrl(message.giftImageUrl, message.consumeBadgeImageUrl);
}
