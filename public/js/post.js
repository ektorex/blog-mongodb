
// Verificar sesión
const userId = localStorage.getItem("user_id");
if (!userId) {
  window.location.href = "login.html";
}
// Obtener el ID del artículo desde la URL (?id=...)
const params = new URLSearchParams(window.location.search);
const articleId = params.get("id");

async function cargarArticulo() {
  const res = await fetch(`/api/articles/${articleId}`);
  const article = await res.json();

  const postDiv = document.getElementById("post");
  postDiv.innerHTML = `
    <h1>${article.title}</h1>
    <p>${article.text}</p>
    <small>Publicado el ${new Date(article.pub_date).toLocaleDateString()}</small>
  `;
}

async function cargarComentarios() {
  const res = await fetch(`/api/articles/${articleId}/comments`);
  const comments = await res.json();

  const container = document.getElementById("comments");
  if (!comments.length) {
    container.innerHTML = "<p>No hay comentarios aún.</p>";
    return;
  }

  container.innerHTML = comments
    .map(
      (c) => `
      <div class="comment">
        <strong>${c.name}</strong> <small>${new Date(c.fecha_comentario).toLocaleDateString()}</small><br>
        <p>${c.text}</p>
        ${c.url ? `<a href="${c.url}" target="_blank">${c.url}</a>` : ""}
      </div>
    `
    )
    .join("");
}

document.getElementById("commentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {
    name: document.getElementById("name").value,
    url: null,
    text: document.getElementById("text").value,
    user_id: localStorage.getItem("user_id")
  };

  const res = await fetch(`/api/articles/${articleId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (res.ok) {
    document.getElementById("status").textContent = "✅ Comentario agregado.";
    e.target.reset();
    await cargarComentarios();
  } else {
    document.getElementById("status").textContent = "❌ Error al agregar comentario.";
  }
});

cargarArticulo();
cargarComentarios();
