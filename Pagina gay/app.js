// =============================================
//  MERCADO CENTRAL — Lógica principal
// =============================================

// ── Datos de productos ──
const PRODUCTOS = [
  { id: 1, nombre: "Manzanas Rojas",    emoji: "🍎", precio: 2.50, unidad: "kg",  categoria: "frutas",    desc: "Frescas del día, selección premium." },
  { id: 2, nombre: "Plátanos",          emoji: "🍌", precio: 1.20, unidad: "racimo", categoria: "frutas", desc: "Maduros en su punto exacto." },
  { id: 3, nombre: "Fresas",            emoji: "🍓", precio: 3.80, unidad: "cajita", categoria: "frutas", desc: "Recogidas esta mañana." },
  { id: 4, nombre: "Mangos",            emoji: "🥭", precio: 2.90, unidad: "kg",  categoria: "frutas",    desc: "Variedad Manila, muy dulces." },
  { id: 5, nombre: "Tomates",           emoji: "🍅", precio: 1.80, unidad: "kg",  categoria: "verduras",  desc: "De invernadero local." },
  { id: 6, nombre: "Zanahorias",        emoji: "🥕", precio: 0.90, unidad: "manojo", categoria: "verduras", desc: "Con todo su verde fresco." },
  { id: 7, nombre: "Lechugas",          emoji: "🥬", precio: 1.10, unidad: "unidad", categoria: "verduras", desc: "Crocantes, perfectas para ensaladas." },
  { id: 8, nombre: "Aguacates",         emoji: "🥑", precio: 3.20, unidad: "kg",  categoria: "verduras",  desc: "En su punto de maduración." },
  { id: 9, nombre: "Queso Fresco",      emoji: "🧀", precio: 4.50, unidad: "bloque", categoria: "lacteos", desc: "Artesanal, elaborado el mismo día." },
  { id:10, nombre: "Leche Entera",      emoji: "🥛", precio: 1.60, unidad: "litro",  categoria: "lacteos", desc: "De ganadería local certificada." },
  { id:11, nombre: "Yogur Natural",     emoji: "🫙", precio: 2.20, unidad: "500g",   categoria: "lacteos", desc: "Sin azúcar añadida, cremoso." },
  { id:12, nombre: "Pan Artesanal",     emoji: "🍞", precio: 2.80, unidad: "unidad", categoria: "panaderia", desc: "Horneado cada mañana." },
  { id:13, nombre: "Croissants",        emoji: "🥐", precio: 1.50, unidad: "unidad", categoria: "panaderia", desc: "Hojaldrados, recién salidos del horno." },
  { id:14, nombre: "Tortillas de Maíz", emoji: "🫓", precio: 0.80, unidad: "docena", categoria: "panaderia", desc: "Masa nixtamalizada tradicional." },
];

// ── Estado de la aplicación ──
let carrito = [];
let categoriaActual = "todos";

// ── Referencias al DOM ──
const productosGrid  = document.getElementById("productosGrid");
const cartCount      = document.getElementById("cartCount");
const cartItems      = document.getElementById("cartItems");
const cartFooter     = document.getElementById("cartFooter");
const cartTotal      = document.getElementById("cartTotal");
const cartDrawer     = document.getElementById("cartDrawer");
const overlay        = document.getElementById("overlay");
const cartBtn        = document.getElementById("cartBtn");
const closeCart      = document.getElementById("closeCart");
const checkoutBtn    = document.getElementById("checkoutBtn");
const checkoutModal  = document.getElementById("checkoutModal");
const closeModal     = document.getElementById("closeModal");
const confirmBtn     = document.getElementById("confirmBtn");
const modalSummary   = document.getElementById("modalSummary");
const modalTotal     = document.getElementById("modalTotal");
const toast          = document.getElementById("toast");
const catPills       = document.querySelectorAll(".cat-pill");
const contactForm    = document.getElementById("contactForm");

// =============================================
//  RENDERIZAR PRODUCTOS
// =============================================
function renderProductos(lista) {
  productosGrid.innerHTML = "";

  if (lista.length === 0) {
    productosGrid.innerHTML = `<p class="no-results">No hay productos en esta categoría.</p>`;
    return;
  }

  lista.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-card__img">${p.emoji}</div>
      <div class="product-card__body">
        <p class="product-card__cat">${p.categoria}</p>
        <h3 class="product-card__name">${p.nombre}</h3>
        <p class="product-card__desc">${p.desc}</p>
        <div class="product-card__footer">
          <div>
            <div class="product-card__price">$${p.precio.toFixed(2)}</div>
            <div class="product-card__unit">por ${p.unidad}</div>
          </div>
          <button class="add-btn" data-id="${p.id}" title="Agregar al carrito">+</button>
        </div>
      </div>`;
    productosGrid.appendChild(card);
  });

  // Asignar eventos a los botones "+"
  productosGrid.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      agregarAlCarrito(id);
    });
  });
}

// =============================================
//  LÓGICA DEL CARRITO
// =============================================

function agregarAlCarrito(id) {
  const producto = PRODUCTOS.find(p => p.id === id);
  if (!producto) return;

  const item = carrito.find(i => i.id === id);
  if (item) {
    item.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  actualizarCarrito();
  mostrarToast(`${producto.emoji} ${producto.nombre} agregado`);
  animarContador();
}

function cambiarCantidad(id, delta) {
  const idx = carrito.findIndex(i => i.id === id);
  if (idx === -1) return;

  carrito[idx].cantidad += delta;

  if (carrito[idx].cantidad <= 0) {
    carrito.splice(idx, 1);
  }

  actualizarCarrito();
}

function calcularTotal() {
  return carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
}

function calcularTotalItems() {
  return carrito.reduce((sum, i) => sum + i.cantidad, 0);
}

function actualizarCarrito() {
  // Contador del header
  const total = calcularTotalItems();
  cartCount.textContent = total;

  // Items del drawer
  if (carrito.length === 0) {
    cartItems.innerHTML = `<p class="cart-empty">Tu carrito está vacío.</p>`;
    cartFooter.style.display = "none";
  } else {
    cartItems.innerHTML = "";
    carrito.forEach(item => {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <span class="cart-item__emoji">${item.emoji}</span>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.nombre}</div>
          <div class="cart-item__price">$${(item.precio * item.cantidad).toFixed(2)}</div>
        </div>
        <div class="cart-item__controls">
          <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
          <span class="qty-num">${item.cantidad}</span>
          <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
        </div>`;
      cartItems.appendChild(div);
    });

    // Eventos de cantidad
    cartItems.querySelectorAll(".qty-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        cambiarCantidad(parseInt(btn.dataset.id), parseInt(btn.dataset.delta));
      });
    });

    cartFooter.style.display = "flex";
    cartTotal.textContent = `$${calcularTotal().toFixed(2)}`;
  }
}

// =============================================
//  ABRIR / CERRAR CARRITO
// =============================================

function abrirCarrito() {
  cartDrawer.classList.add("open");
  overlay.classList.add("visible");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function cerrarCarrito() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("visible");
  cartDrawer.setAttribute("aria-hidden", "true");
}

cartBtn.addEventListener("click", abrirCarrito);
closeCart.addEventListener("click", cerrarCarrito);
overlay.addEventListener("click", cerrarCarrito);

// =============================================
//  FILTRO POR CATEGORÍA
// =============================================

catPills.forEach(pill => {
  pill.addEventListener("click", () => {
    catPills.forEach(p => p.classList.remove("cat-pill--active"));
    pill.classList.add("cat-pill--active");

    categoriaActual = pill.dataset.cat;
    const filtrados = categoriaActual === "todos"
      ? PRODUCTOS
      : PRODUCTOS.filter(p => p.categoria === categoriaActual);

    renderProductos(filtrados);
  });
});

// =============================================
//  MODAL CHECKOUT
// =============================================

checkoutBtn.addEventListener("click", () => {
  if (carrito.length === 0) return;

  // Resumen de productos
  modalSummary.innerHTML = carrito.map(i => `
    <div class="modal__summary-item">
      <span>${i.emoji} ${i.nombre} x${i.cantidad}</span>
      <span>$${(i.precio * i.cantidad).toFixed(2)}</span>
    </div>`).join("");

  modalTotal.textContent = `$${calcularTotal().toFixed(2)}`;
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  cerrarCarrito();
});

closeModal.addEventListener("click", cerrarModal);
checkoutModal.addEventListener("click", e => {
  if (e.target === checkoutModal) cerrarModal();
});

function cerrarModal() {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
}

confirmBtn.addEventListener("click", () => {
  const nombre   = document.getElementById("clientName").value.trim();
  const direccion = document.getElementById("clientAddress").value.trim();
  const telefono = document.getElementById("clientPhone").value.trim();

  if (!nombre || !direccion || !telefono) {
    mostrarToast("⚠️ Completa todos los campos");
    return;
  }

  // Simular pedido confirmado
  cerrarModal();
  carrito = [];
  actualizarCarrito();
  mostrarToast(`✅ Pedido confirmado, ${nombre}. ¡Gracias!`);

  // Limpiar formulario
  document.getElementById("clientName").value    = "";
  document.getElementById("clientAddress").value = "";
  document.getElementById("clientPhone").value   = "";
});

// =============================================
//  FORMULARIO DE CONTACTO
// =============================================

contactForm.addEventListener("submit", e => {
  e.preventDefault();
  mostrarToast("✅ Mensaje enviado. Te contactamos pronto.");
  contactForm.reset();
});

// =============================================
//  UTILIDADES
// =============================================

let toastTimer;
function mostrarToast(mensaje) {
  toast.textContent = mensaje;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function animarContador() {
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth; // forzar reflow para reiniciar animación
  cartCount.classList.add("bump");
  setTimeout(() => cartCount.classList.remove("bump"), 300);
}

// =============================================
//  INICIO
// =============================================
renderProductos(PRODUCTOS);
