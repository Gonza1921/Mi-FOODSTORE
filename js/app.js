// -------------------- CONFIG --------------------
const API_URL = "http://localhost:8080/api";

// Email del usuario logueado (para acciones de admin)
let loggedUserEmail = "";

// Helper genérico de fetch
async function fetchAPI(url, options = {}) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `Error ${response.status}`);
        }
        if (response.status !== 204) return await response.json();
        return null;
    } catch (err) {
        console.error("Fetch Error:", err);
        alert(err.message);
        throw err;
    }
}

// -------------------- USER (AUTH) --------------------
// Registrar usuario
async function registerUser(name, email, password) {
    const user = { name, email, password, role: "cliente" };
    const data = await fetchAPI(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
        credentials: "include"
    });
    loggedUserEmail = data.email;
    console.log("Usuario registrado:", data);
    return data;
}

// Registrar admin
async function registerAdmin(name, email, password) {
    const user = { name, email, password };
    const data = await fetchAPI(`${API_URL}/auth/register-admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
        credentials: "include"
    });
    loggedUserEmail = data.email;
    console.log("Admin registrado:", data);
    return data;
}

// Login
async function loginUser(email, password) {
    const user = { email, password };
    const data = await fetchAPI(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
        credentials: "include"
    });
    loggedUserEmail = data.email;
    console.log("Usuario logueado:", data);
    return data;
}

// -------------------- PRODUCTS --------------------
async function getProducts() {
    const data = await fetchAPI(`${API_URL}/products`, {
        method: "GET",
        credentials: "include"
    });
    console.log("Products:", data);
    return data;
}

async function createProduct(product) {
    return await fetchAPI(`${API_URL}/products?email=${loggedUserEmail}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
        credentials: "include"
    });
}

async function updateProduct(id, product) {
    return await fetchAPI(`${API_URL}/products/${id}?email=${loggedUserEmail}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
        credentials: "include"
    });
}

async function deleteProduct(id) {
    return await fetchAPI(`${API_URL}/products/${id}?email=${loggedUserEmail}`, {
        method: "DELETE",
        credentials: "include"
    });
}

// -------------------- CATEGORIES --------------------
async function getCategories() {
    const data = await fetchAPI(`${API_URL}/categories`, { method: "GET", credentials: "include" });
    console.log("Categories:", data);
    return data;
}

async function createCategory(category) {
    return await fetchAPI(`${API_URL}/categories?email=${loggedUserEmail}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
        credentials: "include"
    });
}

async function updateCategory(id, category) {
    return await fetchAPI(`${API_URL}/categories/${id}?email=${loggedUserEmail}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
        credentials: "include"
    });
}

async function deleteCategory(id) {
    return await fetchAPI(`${API_URL}/categories/${id}?email=${loggedUserEmail}`, {
        method: "DELETE",
        credentials: "include"
    });
}

// -------------------- PEDIDOS --------------------
async function createPedido(pedido) {
    return await fetchAPI(`${API_URL}/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido),
        credentials: "include"
    });
}

async function getPedido(id) {
    return await fetchAPI(`${API_URL}/pedidos/${id}`, {
        method: "GET",
        credentials: "include"
    });
}

async function deletePedido(id) {
    return await fetchAPI(`${API_URL}/pedidos/${id}`, {
        method: "DELETE",
        credentials: "include"
    });
}

// -------------------- EJEMPLOS --------------------
// registerUser("Gonza", "gonza@email.com", "1234");
// loginUser("gonza@email.com", "1234");
// getProducts();
// createProduct({ name: "Pizza", price: 100, categoryId: 1 });
