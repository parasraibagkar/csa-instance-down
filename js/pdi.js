/* Read-only connection to a personal developer instance.
   OAuth authorization code with PKCE. The token lives in memory and is never stored. */
(function () {
  let token = null, expires = 0;
  const redirect = () => location.origin + location.pathname;
  function clean(url) {
    let h = String(url || "").trim();
    if (!h) throw new Error("Enter your PDI address, such as https://dev12345.service-now.com.");
    if (!/^https?:\/\//i.test(h)) h = "https://" + h;
    let u; try { u = new URL(h); } catch (e) { throw new Error("That isn’t a web address. Use one like https://dev12345.service-now.com."); }
    if (!/^[a-z0-9-]+\.service-now\.com$/i.test(u.hostname)) throw new Error("The address must end in .service-now.com.");
    return "https://" + u.hostname.toLowerCase();
  }
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const rnd = () => b64(crypto.getRandomValues(new Uint8Array(32)));
  async function connect() {
    const { url, client } = Engine.state.pdi;
    if (!url) throw new Error("Save your PDI address first.");
    if (!client) throw new Error("Save the client ID from your PDI first.");
    if (!window.isSecureContext || !crypto.subtle || location.protocol === "file:") throw new Error("Connecting works on the hosted https version of the game, not from a file on your computer.");
    const verifier = rnd(), state = rnd();
    sessionStorage.setItem("csa-oauth", JSON.stringify({ verifier, state, url, client }));
    const challenge = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    location.assign(url + "/oauth_auth.do?" + new URLSearchParams({ response_type: "code", client_id: client, redirect_uri: redirect(), state, code_challenge: challenge, code_challenge_method: "S256" }));
  }
  async function finish() { // returns true when a sign-in just completed
    const p = new URLSearchParams(location.search);
    if (!p.has("code") && !p.has("error")) return false;
    history.replaceState(null, "", redirect() + location.hash);
    let saved = null; try { saved = JSON.parse(sessionStorage.getItem("csa-oauth")); } catch (e) { /* none */ }
    sessionStorage.removeItem("csa-oauth");
    if (p.has("error")) throw new Error("Your PDI refused the sign-in (" + p.get("error").slice(0, 60) + "). Check the client ID and redirect URL.");
    if (!saved || saved.state !== p.get("state")) throw new Error("This sign-in didn’t start here, so it was ignored. Select Connect again.");
    let r;
    try {
      r = await fetch(saved.url + "/oauth_token.do", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "authorization_code", code: p.get("code"), client_id: saved.client, redirect_uri: redirect(), code_verifier: saved.verifier }) });
    } catch (e) { throw new Error("Your PDI blocked the sign-in request. Check that glide.oauth.cors.allowed.origin is exactly " + location.origin + ", including https://."); }
    const b = await r.json().catch(() => ({}));
    if (!r.ok || !b.access_token) throw new Error("Your PDI didn’t issue a token (status " + r.status + "). Check that the client is public and uses PKCE.");
    token = b.access_token; expires = Date.now() + (Number(b.expires_in) || 1800) * 1000;
    return true;
  }
  const connected = () => !!token && Date.now() < expires;
  async function exists(table, query) {
    if (!connected()) throw new Error("Connect your PDI first. Sessions end when you reload the page.");
    let r;
    try {
      r = await fetch(Engine.state.pdi.url + "/api/now/table/" + table + "?" + new URLSearchParams({ sysparm_query: query, sysparm_fields: "sys_id", sysparm_limit: "1" }),
        { headers: { Accept: "application/json", Authorization: "Bearer " + token } });
    } catch (e) { throw new Error("Couldn’t reach your PDI. It may be hibernating, or the CORS rule may be missing the Authorization header, as in step 3."); }
    if (r.status === 401) { token = null; throw new Error("Your PDI session ended. Connect again."); }
    if (r.status === 403) throw new Error("Your PDI user can’t read " + table + ".");
    if (!r.ok) throw new Error("Your PDI returned status " + r.status + ".");
    const b = await r.json().catch(() => null);
    if (!b || !Array.isArray(b.result)) throw new Error("Your PDI sent an unexpected reply. It may be waking up, so try again in a minute.");
    return b.result.length > 0;
  }
  window.PDI = { clean, connect, finish, connected, exists, redirect, disconnect() { token = null; } };
})();
