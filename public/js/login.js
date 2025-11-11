
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const userId = document.getElementById("user_id").value.trim();
  if (!userId) {
    alert("Por favor, introduce tu ID de usuario.");
    return;
  }

  localStorage.setItem("user_id", userId);
  window.location.href = "index.html";
});
