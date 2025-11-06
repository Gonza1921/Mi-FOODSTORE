/* js/app.js
   Frontend completo para Users, Categories, Products y Pedidos usando Spring Boot backend.
*/

(function () {
  const API_BASE = "http://localhost:8080/api";

  // ---------------------- USER AUTH ----------------------
  async function registerUser(name, email, password) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password })
      });
      if (!res.ok) throw await res.json();
      const data = await res.json();
      alert(`Registro exitoso. ¡Bienvenido, ${data.name}!`);
      window.location.href = "login.html";
    } catch (err) {
      console.error(err);
      alert(err.message || "Error al registrar usuario");
    }
  }

  async function loginUser(email, password) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw await res.json();
      const data = await res.json();
      localStorage.setItem('lb_currentUser', JSON.stringify(data));
      alert(`Bienvenido, ${data.name}!`);
      window.location.href = "index.html";
    } catch (err) {
      console.error(err);
      alert(err.message || "Error al iniciar sesión");
    }
  }

  // ---------------------- FETCH HELPERS ----------------------
  async function apiGet(endpoint) {
    const res = await fetch(`${API_BASE}/${endpoint}`, { credentials: "include" });
    return res.ok ? res.json() : Promise.reject(res);
  }

  async function apiPost(endpoint, body, email = null) {
    const url = email ? `${API_BASE}/${endpoint}?email=${encodeURIComponent(email)}` : `${API_BASE}/${endpoint}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body)
    });
    return res.ok ? res.json() : Promise.reject(res);
  }

  async function apiPut(endpoint, body, email = null) {
    const url = email ? `${API_BASE}/${endpoint}?email=${encodeURIComponent(email)}` : `${API_BASE}/${endpoint}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body)
    });
    return res.ok ? res.json() : Promise.reject(res);
  }

  async function apiDelete(endpoint, email = null) {
    const url = email ? `${API_BASE}/${endpoint}?email=${encodeURIComponent(email)}` : `${API_BASE}/${endpoint}`;
    const res = await fetch(url, { method: "DELETE", credentials: "include" });
    if (!res.ok) throw res;
  }

  // ---------------------- REGISTER / LOGIN FORMS ----------------------
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('r-name').value.trim();
      const email = document.getElementById('r-email').value.trim();
      const pass1 = document.getElementById('r-pass').value;
      const pass2 = document.getElementById('r-pass2').value;
      if (!name || !email || !pass1) return alert("Completá todos los campos");
      if (pass1 !== pass2) return alert("Las contraseñas no coinciden");
      registerUser(name, email, pass1);
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('l-email').value.trim();
      const password = document.getElementById('l-pass').value;
      loginUser(email, password);
    });
  }

  // ---------------------- HEADER AUTH ----------------------
  function setupHeaderAuth() {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    const nav = document.querySelector('header nav ul');
    if (!nav) return;

    const existing = nav.querySelector('.auth-li');
    if (existing) existing.remove();

    const li = document.createElement('li');
    li.classList.add('auth-li');
    if (user) {
      const a = document.createElement('a');
      a.href = "#";
      a.textContent = "Cerrar sesión";
      a.addEventListener('click', e => {
        e.preventDefault();
        localStorage.removeItem('lb_currentUser');
        alert("Sesión cerrada");
        window.location.href = "index.html";
      });
      li.appendChild(a);
    } else {
      const a = document.createElement('a');
      a.href = "login.html";
      a.textContent = "Iniciar sesión";
      li.appendChild(a);
    }
    nav.appendChild(li);
  }

  document.addEventListener('DOMContentLoaded', setupHeaderAuth);

  // ---------------------- CATEGORY ----------------------
  async function getCategories() { return apiGet("categories"); }
  async function createCategory(categoryName) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    if (!user || user.role !== "admin") return alert("Solo admin puede crear categorías");
    return apiPost("categories", { name: categoryName }, user.email);
  }
  async function updateCategory(id, name) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    return apiPut(`categories/${id}`, { name }, user.email);
  }
  async function deleteCategory(id) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    return apiDelete(`categories/${id}`, user.email);
  }

  // ---------------------- PRODUCT ----------------------
  async function getProducts() { return apiGet("products"); }
  async function createProduct(product) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    if (!user || user.role !== "admin") return alert("Solo admin puede crear productos");
    return apiPost("products", product, user.email);
  }
  async function updateProduct(id, product) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    return apiPut(`products/${id}`, product, user.email);
  }
  async function deleteProduct(id) {
    const user = JSON.parse(localStorage.getItem('lb_currentUser') || 'null');
    return apiDelete(`products/${id}`, user.email);
  }

  // ---------------------- PEDIDO ----------------------
  async function createPedido(pedido) { return apiPost("pedidos", pedido); }
  async function getPedido(id) { return apiGet(`pedidos/${id}`); }
  async function deletePedido(id) { return apiDelete(`pedidos/${id}`); }

  // ---------------------- EXPORTS ----------------------
  window.AppAPI = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    createPedido,
    getPedido,
    deletePedido
  };
})();
