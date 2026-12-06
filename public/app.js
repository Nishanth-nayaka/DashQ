import { products, suggestions } from "./catalog.js";

const $ = selector => document.querySelector(selector);
const grid = $("#product-grid"), searchInput = $("#search-input"), suggestionBox = $("#suggestions"), compare = new Set();
const rupees = amount => `â‚¹${amount.toLocaleString("en-IN")}`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const mouseQualifierTokens = new Set(["wireless", "for", "pc", "laptop", "office", "rechargeable", "and", "keyboard", "combo", "macbook", "hp", "mac", "gaming", "bluetooth", "portronics"]);
const categoryLabels = { mouse: "Mice", keyboard: "Keyboards", headphones: "Headphones", speaker: "Speakers", charger: "Chargers", "laptop accessory": "Laptop accessories" };
function normalizeSearchTokens(value) {
  return (String(value).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).map(token => {
    if (token === "mice") return "mouse";
    if (token.endsWith("ies") && token.length > 4) return `${token.slice(0, -3)}y`;
    if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) return token.slice(0, -1);
    return token;
  });
}
let filtered = [...products];

function card(product) {
  const chosen = compare.has(product.id);
  const art = product.category === "mouse"
    ? '<div class="mouse-mini"><i></i><b></b></div>'
    : `<span class="device-mini" aria-hidden="true">${({ keyboard: "âŒ¨", headphones: "ðŸŽ§", speaker: "ðŸ”Š", charger: "ðŸ”Œ", "laptop accessory": "ðŸ’»" })[product.category] || "â—ˆ"}</span>`;
  return `<article class="product-card"><div class="product-visual" style="--product-tint:${product.color}"><span class="demo-label">DEMO PICK</span>${product.sponsored ? '<span class="sponsored-label">Sponsored Â· demo placement</span>' : ''}${art}<span class="visual-caption">${escapeHtml(product.bestFor)}</span></div><div class="product-details"><div class="product-brand">${escapeHtml(product.brand)}</div><h3>${escapeHtml(product.name)}</h3><div class="rating-line"><span class="stars" aria-label="demo rating: ${product.rating} out of 5 stars">${"â˜…".repeat(Math.round(product.rating))}${"â˜†".repeat(5 - Math.round(product.rating))}</span><strong>${product.rating.toFixed(1)}</strong><small class="demo-rating-label">demo rating</small><span>(${product.reviews.toLocaleString()} demo reviews)</span></div><div class="price">${rupees(product.price)} <small>demo price</small></div><div class="spec-list"><span>â—‰ ${escapeHtml(product.connection)}</span><span>âŒ ${escapeHtml(product.battery)}</span><span>â†— ${escapeHtml(product.weight)}</span></div><label class="compare-check"><input type="checkbox" data-compare="${product.id}" ${chosen ? "checked" : ""} ${compare.size >= 3 && !chosen ? "disabled" : ""}><span class="checkmark">âœ“</span> Add to compare</label></div></article>`;
}
function updateCompare() {
  const dock = $("#compare-dock"); dock.hidden = compare.size === 0;
  $("#compare-count").textContent = `${compare.size} selected`;
  document.querySelectorAll("[data-compare]").forEach(input => { input.disabled = compare.size >= 3 && !compare.has(input.dataset.compare); });
}
function render() {
  const query = searchInput.value.trim();
  const queryTokens = normalizeSearchTokens(query);
  const mouseQuery = queryTokens.includes("mouse");
  const matchTokens = mouseQuery ? queryTokens.filter(token => token !== "mouse" && !mouseQualifierTokens.has(token)) : queryTokens;
  filtered = products.filter(product => {
    if (mouseQuery && product.category !== "mouse") return false;
    const searchable = [product.name, product.brand, product.category, product.bestFor, product.connection, product.battery, product.weight, ...(product.searchTerms || [])].join(" ");
    const productTokens = new Set(normalizeSearchTokens(searchable));
    return matchTokens.every(token => productTokens.has(token));
  });
  const sorted = [...filtered];
  const sort = $("#sort-select").value;
  if (sort === "price-low") sorted.sort((a,b) => a.price-b.price);
  if (sort === "rating") sorted.sort((a,b) => b.rating-a.rating);
  grid.innerHTML = sorted.map(card).join("");
  const categories = new Set(sorted.map(product => product.category));
  $("#result-title").textContent = categories.size === 1 ? categoryLabels[sorted[0].category] : query ? "Search results" : "All demo picks";
  $("#result-count").textContent = `Â· ${sorted.length} ${sorted.length === 1 ? "pick" : "picks"}`;
  $("#empty-state").hidden = sorted.length !== 0; grid.hidden = !sorted.length;
  grid.querySelectorAll("[data-compare]").forEach(input => input.addEventListener("change", () => { if (input.checked) compare.add(input.dataset.compare); else compare.delete(input.dataset.compare); updateCompare(); }));
  updateCompare();
}
function showSuggestions() {
  const q = normalizeSearchTokens(searchInput.value).join(" ");
  const matches = q ? suggestions.filter(item => normalizeSearchTokens(item).join(" ").includes(q)).slice(0, 10) : [];
  $("#suggestions-list").innerHTML = matches.map((item, i) => `<li role="option" tabindex="0" data-suggestion="${escapeHtml(item)}"><span>âŒ•</span>${escapeHtml(item)}${i === 0 ? '<small>Observed suggestion</small>' : ""}</li>`).join("");
  suggestionBox.hidden = !matches.length;
  suggestionBox.querySelectorAll("[data-suggestion]").forEach(item => {
    const select = () => { searchInput.value = item.dataset.suggestion; suggestionBox.hidden = true; render(); };
    item.addEventListener("click", select); item.addEventListener("keydown", e => { if (e.key === "Enter") select(); });
  });
}
searchInput.addEventListener("input", () => { showSuggestions(); render(); });
searchInput.addEventListener("focus", showSuggestions);
$("#search-form").addEventListener("submit", e => { e.preventDefault(); suggestionBox.hidden = true; render(); $("#results").scrollIntoView({ behavior: "smooth" }); });
document.addEventListener("click", e => { if (!e.target.closest("#search-form")) suggestionBox.hidden = true; });
$("#sort-select").addEventListener("change", render);
$("#clear-search").addEventListener("click", () => { searchInput.value = ""; render(); });
$("#clear-compare").addEventListener("click", () => { compare.clear(); $("#comparison").hidden = true; render(); });
$("#compare-button").addEventListener("click", () => {
  const chosen = products.filter(p => compare.has(p.id));
  const rows = [["Price", p => rupees(p.price)], ["Rating", p => `${p.rating} / 5 (${p.reviews.toLocaleString()} demo reviews)`], ["Connection", p => p.connection], ["Battery", p => p.battery], ["Weight", p => p.weight], ["Best for", p => p.bestFor]];
  $("#comparison").innerHTML = `<div class="comparison-head"><div><div class="eyebrow">SIDE BY SIDE</div><h3>Your comparison</h3></div><button id="close-comparison" aria-label="Close comparison">Ã—</button></div><div class="comparison-scroll"><table><thead><tr><th>Details</th>${chosen.map(p => `<th>${escapeHtml(p.name)}</th>`).join("")}</tr></thead><tbody>${rows.map(([label, fn]) => `<tr><th>${label}</th>${chosen.map(p => `<td>${escapeHtml(fn(p))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  $("#comparison").hidden = false; $("#close-comparison").addEventListener("click", () => { $("#comparison").hidden = true; });
  $("#comparison").scrollIntoView({ behavior: "smooth", block: "center" });
});

const assistantForm = $("#assistant-form"), assistantInput = $("#assistant-question");
function addMessage(role, text) {
  const node = document.createElement("div"); node.className = `message ${role}`;
  node.textContent = text; $("#chat-messages").append(node); node.scrollIntoView({ block: "nearest", behavior: "smooth" });
  return node;
}
async function ask(question) {
  if (!question.trim()) return;
  assistantInput.value = ""; addMessage("user", question);
  const pending = addMessage("assistant pending", "Thinking through the trade-offsâ€¦");
  assistantForm.querySelector("button").disabled = true;
  try {
    const selected = compare.size ? products.filter(p => compare.has(p.id)) : filtered;
    const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, products: selected }) });
    const result = await response.json();
    if (!response.ok) { pending.remove(); addMessage("error", result.error || "AI is not available. Check the local setup instructions."); }
    else { pending.classList.remove("pending"); pending.textContent = result.answer; }
  } catch { pending.remove(); addMessage("error", "Could not reach the AI service. Check that DashQ is running and try again."); }
  finally { assistantForm.querySelector("button").disabled = false; }
}
assistantForm.addEventListener("submit", e => { e.preventDefault(); ask(assistantInput.value); });
document.querySelectorAll("[data-prompt]").forEach(button => button.addEventListener("click", () => ask(button.dataset.prompt)));
fetch("/api/health").then(r => r.json()).then(state => { $("#ai-setup").hidden = state.aiConfigured; assistantInput.disabled = !state.aiConfigured; assistantForm.querySelector("button").disabled = !state.aiConfigured; }).catch(() => { $("#ai-setup").hidden = false; assistantInput.disabled = true; });
render();
