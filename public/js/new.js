
// Verificar sesión
const userId = localStorage.getItem("user_id");
if (!userId) {
  window.location.href = "login.html";
}

document.getElementById("articleForm").addEventListener("submit", async (e) => {
  e.preventDefault();

const data = {
  title: document.getElementById("title").value,
  text: document.getElementById("text").value,
  category: document.getElementById("category").value,
  user_id: localStorage.getItem("user_id")
};
  const res = await fetch("/api/articles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (res.ok) {
    document.getElementById("status").textContent = "✅ Artículo publicado con éxito.";
    e.target.reset();
  } else {
    document.getElementById("status").textContent = "❌ Error al publicar.";
  }
});


async function loadCategories() {
  const res = await fetch("/api/categories"); // o "/api/categorias" si prefieres español
  if (!res.ok) {
    console.error("Error cargando categorías:", res.status, await res.text());
    return;
  }
  const data = await res.json();
  const categories = Array.isArray(data) ? data : [];
  category.innerHTML = `
    <option value="">Todas las categorías</option>
    ${categories.map(c => `<option value="${c}">${c}</option>`).join("")}
  `;
}
loadCategories();

