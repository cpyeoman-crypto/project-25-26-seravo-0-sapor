/* Only this strict schema may reach the public view. */
(function () {
  "use strict";
  function exactKeys(value, required, optional) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid row");
    if (required.some(key => !(key in value)) ||
        Object.keys(value).some(key => !required.includes(key) && !optional.includes(key))) {
      throw new Error("Unexpected public fields");
    }
  }
  const EVENT_ROLES = ["fleet", "hub", "mirror hub", "scout", "mobile", "phone", "travel router",
    "mesh peer", "iot floodlight", "iot plug", "assistant", "iot thermostat", "printer",
    "camera", "tv", "iot ac", "iot hub", "ap", "gateway", "switch", "controller", "iot", "client",
    "telemetry worker", "ingress worker", "mesh worker"];
  const EVENT_SUMMARIES = {
    connect: "A device connection was recorded.",
    disconnect: "A device disconnection was recorded.",
    "node-online": "A managed node reported online.",
    "node-offline": "A managed node reported offline.",
    "uplink-drop": "An uplink status change was recorded.",
    "uplink-restore": "An uplink recovery was recorded.",
    "new-device": "A device observation requires private review.",
    healing: "A bounded recovery event was recorded.",
    watch: "A monitoring event was recorded.",
    report: "A private operational report was generated.",
    alert: "A health event requires private review.",
    recovered: "A recovery was recorded.",
    pulse: "A managed node reported health status.",
    test: "A notification test was recorded."
  };
  const REVIEW_STAGES = {
    needs_decision: "No recorded decision",
    follow_up: "Declined - needs follow-up",
    request_cleared: "Request cleared - incident still open",
    delivery_unconfirmed: "Review delivery unconfirmed"
  };
  function validateEvent(row) {
    exactKeys(row, ["role", "kind", "title", "message", "priority", "age_min"], []);
    if (typeof row.role !== "string" || !/^[a-z0-9][a-z0-9 -]{0,31}$/.test(row.role) ||
        !EVENT_ROLES.includes(row.role.replace(/ [1-9][0-9]*$/, "")) ||
        typeof row.kind !== "string" || !Object.hasOwn(EVENT_SUMMARIES, row.kind) ||
        typeof row.title !== "string" || !row.title.length || row.title.length > 160 ||
        /[\r\n]/.test(row.title) || typeof row.message !== "string" || row.message.length > 4000 ||
        !Number.isInteger(row.priority) || row.priority < 1 || row.priority > 5 ||
        !Number.isInteger(row.age_min) || row.age_min < 0 || row.age_min > 10080) {
      throw new Error("Invalid event");
    }
    const privateText = /https?:\/\/|www\.|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|(?:[A-Za-z]:[\\/]|\/(?:home|srv|etc|opt|var|root)\/)|\b(?:gh[pousr]_|github_pat_|tskey-|AIza)[A-Za-z0-9_-]+|\b(?:password|passwd|psk|secret|token|api[_ -]?key|authorization|cookie)\s*[:=]\s*(?!\[private\])\S+|\b(?:approval|review|acknowledg(?:e)?ment|decision)[ _-]*(?:code|token|key)\s*[:=]\s*(?!\[private\])\S+|<\/?[a-z][^>]*>|[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]|\bfarm[\s._-]*net\b|\bfarmnet_/i;
    const privateAuthorization = /\b(?:sk-[A-Za-z0-9_-]{16,}|AKIA[A-Z0-9]{16}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|(?:ok|no)-[A-Za-z0-9_-]{12})\b|\bBearer\s+\S+|-----BEGIN (?:[A-Z ]*PRIVATE KEY|OPENSSH PRIVATE KEY)-----/i;
    for (const text of [row.title, row.message]) {
      if (privateText.test(text) || privateAuthorization.test(text) || /\b\d{1,3}(?:\.\d{1,3}){3}\b/.test(text) ||
          /(?<!\w)(?:[0-9a-f]{0,4}:){2,}[0-9a-f:.%]*(?!\w)/i.test(text) ||
          /(?<![\w:])(?:[a-f0-9]{2}(?:[:-][a-f0-9]{2}){5}|[a-f0-9]{4}(?:\.[a-f0-9]{4}){2}|[a-f0-9]{12})(?![\w:])/i.test(text)) {
        throw new Error("Unmasked private content");
      }
      for (const field of text.matchAll(/(?:Name|Client|Host|Device|SSID|AP|Access point|Gateway|Network|Source|Target|Peer)\s*[:：]\s*([^|\n`*]+)/gi)) {
        const label = field[1].trim().toLowerCase().replace(/ [1-9][0-9]*$/, "");
        if (![...EVENT_ROLES, "network", "wireless network", "network address", "device"].includes(label)) {
          throw new Error("Unmasked identity field");
        }
      }
    }
  }
  function validate(value) {
    exactKeys(value, ["schema_version", "nodes", "incidents"], ["events"]);
    if (value.schema_version !== 1 || !Array.isArray(value.nodes) ||
        !Array.isArray(value.incidents) || value.nodes.length > 200 || value.incidents.length > 200) {
      throw new Error("Unsupported public snapshot");
    }
    for (const row of value.nodes) {
      exactKeys(row, ["alias", "status"], ["cpu_pct", "ram_pct", "disk_pct"]);
      if (!/^client-[a-f0-9]{20}$/.test(row.alias) ||
          !["online", "offline", "blocked", "unknown"].includes(row.status)) throw new Error("Invalid client");
      for (const key of ["cpu_pct", "ram_pct", "disk_pct"]) {
        if (key in row && (!Number.isFinite(row[key]) || row[key] < 0 || row[key] > 100)) {
          throw new Error("Invalid metric");
        }
      }
    }
    for (const row of value.incidents) {
      exactKeys(row, ["alias", "status", "priority"], ["detail", "review_stage"]);
      if (!/^incident-[a-f0-9]{20}$/.test(row.alias) ||
          !["pending_review", "resolved", "acknowledged"].includes(row.status) ||
          !Number.isInteger(row.priority) || row.priority < 1 || row.priority > 5) {
        throw new Error("Invalid incident");
      }
      if ("review_stage" in row && (typeof row.review_stage !== "string" ||
          !Object.hasOwn(REVIEW_STAGES, row.review_stage))) {
        throw new Error("Invalid review stage");
      }
      if ("detail" in row) validateEvent(row.detail);
    }
    if ("events" in value) {
      if (!Array.isArray(value.events) || value.events.length > 50) throw new Error("Unsupported public feed");
      for (const row of value.events) validateEvent(row);
    }
    return value;
  }
  if (typeof module !== "undefined") module.exports = { validate };
  if (typeof document === "undefined") return;
  let busy = false;
  const PRIORITY_WORDS = {5: "urgent", 4: "important", 3: "routine", 2: "minor", 1: "minor"};
  function renderIncidents(rows) {
    const section = document.getElementById("incidents");
    if (!rows.length) {
      const ok = document.createElement("article");
      ok.className = "resolved";
      const h = document.createElement("h3");
      h.textContent = "✅ No open incidents";
      const p = document.createElement("p");
      p.textContent = "The watcher has no open items for the operator right now.";
      ok.append(h, p);
      section.replaceChildren(ok);
      return;
    }
    const counts = {};
    for (const row of rows) counts[row.priority] = (counts[row.priority] || 0) + 1;
    const card = document.createElement("article");
    card.className = "pending_review";
    const h = document.createElement("h3");
    h.textContent = `📬 ${rows.length} open incident${rows.length === 1 ? "" : "s"}`;
    const p = document.createElement("p");
    p.textContent = Object.keys(counts).sort((a, b) => b - a)
      .map(k => `${counts[k]} ${PRIORITY_WORDS[k] || "routine"}`).join(" · ");
    const note = document.createElement("p");
    note.className = "meta";
    const stages = {};
    for (const row of rows) {
      const label = REVIEW_STAGES[row.review_stage] || "Review stage not provided";
      stages[label] = (stages[label] || 0) + 1;
    }
    note.textContent = Object.entries(stages).map(([label, count]) => `${count}: ${label}`).join(" · ") +
      ". Open incidents include declined follow-ups, not just unanswered requests. Review actions remain private.";
    card.append(h, p, note);
    const details = rows.map(row => {
      const item = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = (row.detail ? row.detail.title : "Details retained privately") +
        " - " + (REVIEW_STAGES[row.review_stage] || "Review stage not provided");
      item.append(summary);
      if (row.detail) {
        const body = document.createElement("div");
        body.className = "body";
        body.textContent = row.detail.message;
        item.append(body);
      }
      return item;
    });
    section.replaceChildren(card, ...details);
  }
  function render(id, rows) {
    const section = document.getElementById(id);
    section.replaceChildren(...rows.map(row => {
      const card = document.createElement("article");
      card.className = row.status;
      const heading = document.createElement("h3");
      heading.textContent = row.alias;
      const detail = document.createElement("p");
      detail.textContent = row.status.replaceAll("_", " ") +
        (row.priority ? ` - priority ${row.priority}` : "");
      card.append(heading, detail);
      for (const [key, label] of [["cpu_pct", "CPU"], ["ram_pct", "RAM"], ["disk_pct", "Disk"]]) {
        if (key in row) {
          const metric = document.createElement("p");
          metric.textContent = `${label}: ${row[key]}%`;
          card.append(metric);
        }
      }
      return card;
    }));
  }
  function age(minutes) {
    if (minutes < 60) return `${minutes} min ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
    return `${Math.floor(minutes / 1440)} d ago`;
  }
  function renderEvents(rows) {
    const section = document.getElementById("events");
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.textContent = "No masked notifications in the published window.";
      section.replaceChildren(empty);
      return;
    }
    section.replaceChildren(...rows.map(row => {
      const card = document.createElement("article");
      card.className = `event p${row.priority}`;
      const heading = document.createElement("h3");
      heading.textContent = row.title;
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = `${row.role} · priority ${row.priority} · ${age(row.age_min)} at snapshot time`;
      card.append(heading, meta);
      if (row.message) {
        const body = document.createElement("div");
        body.className = "body";
        body.textContent = row.message;
        card.append(body);
      }
      return card;
    }));
  }
  async function refresh() {
    if (busy) return;
    busy = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`status.json?t=${Date.now()}`, {cache:"no-store", signal:controller.signal});
      if (!response.ok) throw new Error("Public snapshot unavailable");
      const value = validate(await response.json());
      renderEvents(value.events || []);
      renderIncidents(value.incidents);
      document.getElementById("state").textContent =
        `Snapshot fetched ${new Date().toLocaleTimeString()}. Source freshness is not verified.`;
    } catch {
      document.getElementById("state").textContent = "Refresh failed - retained snapshot is unverified.";
    } finally {
      clearTimeout(timeout);
      busy = false;
    }
  }
  document.getElementById("refresh").addEventListener("click", refresh);
  refresh();
  setInterval(refresh, 60000);
}());
