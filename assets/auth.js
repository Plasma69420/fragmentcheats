"use strict";

// Discord sign-in for a static site (OAuth2 implicit grant, "identify" scope only).
// This only decides what the visitor's own browser shows. Anything that grants keys or spends
// balance must be checked on a server, which verifies the token with Discord itself.
window.Auth = (() => {
  const SESSION = "fragment.discord";
  const PENDING = "fragment.discord.pending";

  const read = (storage, key) => {
    try { return JSON.parse(window[storage].getItem(key)); } catch { return null; }
  };
  const write = (storage, key, value) => {
    try {
      if (value === null) window[storage].removeItem(key);
      else window[storage].setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  };

  const clientId = () => window.STORE.discordClientId;
  const configured = () => /^\d{17,20}$/.test(clientId() ?? "");

  function session() {
    const saved = read("localStorage", SESSION);
    return saved && typeof saved.token === "string" && saved.expiresAt > Date.now() ? saved : null;
  }

  function start() {
    if (!configured()) return false;
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
    if (!write("sessionStorage", PENDING, { state, back: window.location.pathname })) return false;
    const query = new URLSearchParams({
      response_type: "token", client_id: clientId(), scope: "identify", state,
      redirect_uri: window.location.origin + "/"
    });
    window.location.assign("https://discord.com/oauth2/authorize?" + query);
    return true;
  }

  // Handles the return trip from Discord. The token is removed from the address bar immediately.
  function complete() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (!params.has("access_token") && !params.has("error")) return;
    const pending = read("sessionStorage", PENDING);
    write("sessionStorage", PENDING, null);
    const back = typeof pending?.back === "string" && /^\/(?!\/)/.test(pending.back) ? pending.back : "/";
    window.history.replaceState(null, "", back === "/login" ? "/" : back);
    const token = params.get("access_token");
    const lifetime = Number(params.get("expires_in"));
    if (!token || !pending || params.get("state") !== pending.state || !(lifetime > 0)) return;
    write("localStorage", SESSION, { token, expiresAt: Date.now() + lifetime * 1000 });
  }

  function signOut() {
    write("localStorage", SESSION, null);
  }

  function avatarUrl(id, hash) {
    if (/^(a_)?[0-9a-f]{32}$/.test(hash ?? "")) return `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=64`;
    return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`;
  }

  async function profile() {
    const current = session();
    if (!current) return null;
    const response = await fetch("https://discord.com/api/v10/users/@me", { headers: { Authorization: "Bearer " + current.token } });
    if (response.status === 401) signOut();
    if (!response.ok) return null;
    const user = await response.json();
    const name = user.global_name || user.username;
    if (!/^\d{5,25}$/.test(user.id ?? "") || typeof name !== "string" || !name) return null;
    return { name, avatar: avatarUrl(user.id, user.avatar) };
  }

  // null means the balance is unknown, which is different from a real 0.
  async function balance() {
    const current = session();
    const url = window.STORE.balanceUrl;
    if (!current || typeof url !== "string" || !url.startsWith("https://")) return null;
    try {
      const response = await fetch(url, { headers: { Authorization: "Bearer " + current.token } });
      if (!response.ok) return null;
      const value = (await response.json()).balance;
      return Number.isFinite(value) && value >= 0 ? value : null;
    } catch { return null; }
  }

  return { configured, start, complete, signOut, profile, balance };
})();
