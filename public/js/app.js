
// Verificar sesión
const userId = localStorage.getItem("user_id");
if (!userId) window.location.href = "login.html";

document.getElementById("newPostBtn").addEventListener("click", () => {
  window.location.href = "new.html";
});

const feedContainer = document.getElementById("feed");

let allArticles = [];
let categories = [];

async function loadArticles() {
  const res = await fetch("/api/articles");
  allArticles = await res.json();
  renderFeed(allArticles);
 // extractCategories(allArticles);
  await loadCategories();
}


const categoryFilter = document.getElementById("categoryFilter");


async function loadCategories() {
  const res = await fetch("/api/categories"); 
  if (!res.ok) {
    console.error("Error cargando categorías:", res.status, await res.text());
    return;
  }
  const data = await res.json();
  const categories = Array.isArray(data) ? data : [];
  categoryFilter.innerHTML = `
    <option value="">Todas las categorías</option>
    ${categories.map(c => `<option value="${c}">${c}</option>`).join("")}
  `;
}

categoryFilter.addEventListener("change", () => {
  const selected = categoryFilter.value;

const filtered = selected && selected !== "todas"
  ? allArticles.filter(a =>
      Array.isArray(a.categories) &&
      a.categories.some(c => c.name?.toLowerCase() === selected.toLowerCase())
    )
  : allArticles;
  renderFeed(filtered);
});

function renderFeed(articles) {
  if (!articles.length) {
    feedContainer.innerHTML = `<p>No hay artículos aún.</p>`;
    return;
  }

  feedContainer.innerHTML = articles.map(a => `
    <div class="article" onclick="viewArticle('${a._id}')">
      <h2>${a.title}</h2>
      <div class="meta">Publicado el ${new Date(a.pub_date).toLocaleString()}</div>
      ${a.category ? `<div class="category">${a.category}</div>` : ""}
      <p>${a.text.substring(0, 150)}...</p>
    </div>
  `).join("");
}

function viewArticle(id) {
  window.location.href = `post.html?id=${id}`;
}

loadArticles();
