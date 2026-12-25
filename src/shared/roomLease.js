export function acquireRoom(lease, clientId, roomId) {
  const cleanClientId = String(clientId || "unknown").trim() || "unknown";
  const cleanRoomId = String(roomId || "").trim();
  if (!cleanRoomId) return { ok: false, code: "ROOM_REQUIRED" };
  if (!lease) {
    return { ok: true, lease: { roomId: cleanRoomId, owner: cleanClientId, clients: [cleanClientId] } };
  }
  if (lease.roomId !== cleanRoomId && lease.owner !== cleanClientId) {
    return { ok: false, code: "ROOM_CONFLICT", roomId: lease.roomId, owner: lease.owner };
  }
  if (lease.roomId !== cleanRoomId) {
    return { ok: true, lease: { ...lease, roomId: cleanRoomId } };
  }
  return {
    ok: true,
    lease: { ...lease, clients: [...new Set([...lease.clients, cleanClientId])] }
  };
}

export function releaseRoom(lease, clientId) {
  if (!lease) return null;
  const clients = lease.clients.filter(client => client !== clientId);
  if (!clients.length) return null;
  return { ...lease, clients, owner: clients.includes(lease.owner) ? lease.owner : clients[0] };
}
