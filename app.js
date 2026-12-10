// ==================== NAVEGACIÓN ENTRE 3 PANTALLAS ====================
const navButtons = document.querySelectorAll(".nav-btn");
const screens = document.querySelectorAll(".screen");

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.screen;
    navButtons.forEach((b) => b.classList.remove("active"));
    screens.forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(targetId).classList.add("active");
  });
});

// ==================== PANTALLA 1: BUSCADOR DE RUTA ====================
const routeSearchInput = document.getElementById("route-search-input");
const btnSearchRoute = document.getElementById("btn-search-route");
const routePills = document.querySelectorAll(".route-pill");
const mainMapCaption = document.getElementById("main-map-caption");

function updateSelectedRoute(routeName) {
  routeSearchInput.value = routeName;
  mainMapCaption.textContent = `Recorrido activo: ${routeName} (11.4 km • 24 min)`;
  routePills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.route === routeName);
  });
}

routePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    updateSelectedRoute(pill.dataset.route);
  });
});

btnSearchRoute.addEventListener("click", () => {
  const val = routeSearchInput.value.trim();
  if (val) {
    mainMapCaption.textContent = `Recorrido activo: ${val} (Ruta optimizada)`;
  }
});

// ==================== PANTALLA 1: SEGUIMIENTO DE PAGO ====================
const paymentStepper = document.getElementById("payment-stepper");
const segRed = document.getElementById("seg-red");
const segYellow = document.getElementById("seg-yellow");
const segGreen = document.getElementById("seg-green");
const stepNodes = document.querySelectorAll("[data-step-node]");
const paymentStatusText = document.getElementById("payment-status-text");
const btnCyclePayment = document.getElementById("btn-cycle-payment");

const paymentMessages = {
  1: "Estado actual: <strong>Envío</strong> (Rojo) — Solicitud de pago enviada al sistema.",
  2: "Estado actual: <strong>Proceso</strong> (Amarillo) — Validando tarjeta y tarifa preferencial.",
  3: "Estado actual: <strong>Verificación</strong> (Verde) — Pago confirmado y pase QR activo."
};

let currentPaymentStep = 3;

function renderPaymentStep(step) {
  currentPaymentStep = step;
  segRed.classList.toggle("active", step >= 1);
  segYellow.classList.toggle("active", step >= 2);
  segGreen.classList.toggle("active", step >= 3);

  stepNodes.forEach((node) => {
    const num = Number(node.dataset.stepNode);
    node.classList.toggle("dimmed", num > step);
  });

  paymentStatusText.innerHTML = paymentMessages[step];
}

btnCyclePayment.addEventListener("click", () => {
  const next = currentPaymentStep >= 3 ? 1 : currentPaymentStep + 1;
  renderPaymentStep(next);
});

// ==================== PANTALLA 1: COSTO (ALTERNA, ALTERNA, PRINCIPAL) ====================
function createBusSVG(bodyColor, stripeColor, labelCode) {
  return `
    <svg class="bus-svg" viewBox="0 0 140 64" role="img" aria-label="Ilustración de bus ${labelCode}">
      <!-- Sombra -->
      <ellipse cx="70" cy="58" rx="56" ry="4" fill="#cbd5e1"/>
      <!-- Carrocería -->
      <rect x="10" y="10" width="118" height="38" rx="9" fill="${bodyColor}" stroke="#1e293b" stroke-width="2"/>
      <!-- Franja acento -->
      <rect x="11" y="34" width="116" height="6" fill="${stripeColor}"/>
      <!-- Ventanas -->
      <rect x="18" y="16" width="22" height="14" rx="3" fill="#e0ecff"/>
      <rect x="44" y="16" width="22" height="14" rx="3" fill="#e0ecff"/>
      <rect x="70" y="16" width="22" height="14" rx="3" fill="#e0ecff"/>
      <path d="M 96 16 H 118 Q 123 16 123 21 V 30 H 96 Z" fill="#dbeafe"/>
      <!-- Faro -->
      <rect x="122" y="38" width="5" height="5" rx="1.5" fill="#fde047"/>
      <!-- Ruedas -->
      <circle cx="34" cy="48" r="9" fill="#1e293b"/>
      <circle cx="34" cy="48" r="4" fill="#e2e8f0"/>
      <circle cx="104" cy="48" r="9" fill="#1e293b"/>
      <circle cx="104" cy="48" r="4" fill="#e2e8f0"/>
      <!-- Código -->
      <text x="54" y="40" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800" font-family="Segoe UI, sans-serif">${labelCode}</text>
    </svg>
  `;
}

// Orden exacto solicitado: Ruta alterna -> Ruta alterna -> Ruta principal
const costRoutes = [
  {
    id: "alt-1",
    badge: "Ruta alterna",
    isMain: false,
    title: "Ruta Alterna 1 — Vía Av. Sol",
    desc: "26 min • Bus accesible con rampa • Menos tráfico",
    price: "S/ 2.80",
    busLabel: "Bus Accesible 204",
    busSvg: createBusSVG("#2563eb", "#f97316", "BUS 204"),
    svgId: "svg-alt-1"
  },
  {
    id: "alt-2",
    badge: "Ruta alterna",
    isMain: false,
    title: "Ruta Alterna 2 — Corredor Sur",
    desc: "29 min • Bus urbano regular • Paraderos techados",
    price: "S/ 2.10",
    busLabel: "Bus Urbano 118",
    busSvg: createBusSVG("#1e3a8a", "#60a5fa", "BUS 118"),
    svgId: "svg-alt-2"
  },
  {
    id: "main",
    badge: "Ruta principal",
    isMain: true,
    title: "Ruta Principal — Línea Azul 104",
    desc: "24 min • Directa con prioridad silla de ruedas",
    price: "S/ 2.50",
    busLabel: "Bus Principal 104",
    busSvg: createBusSVG("#1d4ed8", "#f97316", "MAIN 104"),
    svgId: "svg-main-route"
  }
];

const costRoutesList = document.getElementById("cost-routes-list");

function highlightMainMapRoute(routeObj) {
  const mainPath = document.getElementById("svg-main-route");
  const mainHigh = document.getElementById("svg-main-highlight");
  const alt1 = document.getElementById("svg-alt-1");
  const alt2 = document.getElementById("svg-alt-2");

  // Reset
  alt1.setAttribute("stroke", "#94a3b8");
  alt1.setAttribute("stroke-width", "5");
  alt2.setAttribute("stroke", "#94a3b8");
  alt2.setAttribute("stroke-width", "5");
  mainPath.setAttribute("stroke", "#94a3b8");
  mainPath.setAttribute("stroke-width", "5");
  mainHigh.setAttribute("opacity", "0");

  if (routeObj.id === "main") {
    mainPath.setAttribute("stroke", "#1d4ed8");
    mainPath.setAttribute("stroke-width", "8");
    mainHigh.setAttribute("opacity", "1");
  } else {
    const activeEl = document.getElementById(routeObj.svgId);
    activeEl.setAttribute("stroke", "#f97316");
    activeEl.setAttribute("stroke-width", "8");
  }

  mainMapCaption.textContent = `${routeObj.title} • Tarifa bus: ${routeObj.price}`;
}

function renderCostRoutes() {
  costRoutesList.innerHTML = "";
  costRoutes.forEach((route) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cost-row ${route.isMain ? "selected" : ""}`;
    btn.innerHTML = `
      <div class="cost-route-info">
        <span class="cost-route-type ${route.isMain ? "type-main" : "type-alt"}">${route.badge}</span>
        <h3>${route.title}</h3>
        <p>${route.desc}</p>
      </div>
      <div class="cost-price-box">
        <strong>${route.price}</strong>
        <span>Pasaje en bus</span>
      </div>
      <div class="bus-visual-box">
        ${route.busSvg}
        <small>${route.busLabel}</small>
      </div>
    `;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cost-row").forEach((r) => r.classList.remove("selected"));
      btn.classList.add("selected");
      highlightMainMapRoute(route);
    });
    costRoutesList.appendChild(btn);
  });
}

// ==================== PANTALLA 2: NOTIFICACIONES POR FECHA ====================
const notificationsByDate = {
  hoy: [
    {
      type: "alert",
      icon: "!",
      title: "Aviso de construcción — Avenida Palacios",
      desc: "Mantenimiento de calzada entre cuadras 4 y 6. Se recomienda tomar la Ruta Alterna por Malecón Iluminado.",
      time: "Hoy • 10:15 a. m."
    },
    {
      type: "info",
      icon: "✓",
      title: "Bus accesible confirmado en paradero inicial",
      desc: "La unidad Línea Azul 104 con rampa para silla de ruedas llegará en 4 minutos.",
      time: "Hoy • 12:30 p. m."
    }
  ],
  ayer: [
    {
      type: "alert",
      icon: "!",
      title: "Congestión temporal en Óvalo Central",
      desc: "Demora de 8 minutos en horario pico nocturno. Desvío seguro habilitado.",
      time: "Ayer • 06:40 p. m."
    },
    {
      type: "info",
      icon: "★",
      title: "Resumen post-trayecto guardado",
      desc: "Ahorraste 11 minutos usando la ruta alterna sugerida por OptiViaje.",
      time: "Ayer • 07:25 p. m."
    }
  ],
  "08dic": [
    {
      type: "alert",
      icon: "!",
      title: "Inicio programado de obra en Avenida Palacios",
      desc: "Señalización preventiva instalada por la municipalidad durante toda la semana.",
      time: "08 Dic • 08:00 a. m."
    },
    {
      type: "info",
      icon: "i",
      title: "Nuevo corredor iluminado disponible",
      desc: "Se integraron 4 nuevos paraderos con cámaras y vigilancia en la Ruta por Seguridad.",
      time: "08 Dic • 03:15 p. m."
    }
  ]
};

const dateTabs = document.querySelectorAll(".date-tab");
const notificationsList = document.getElementById("notifications-list");

function renderNotifications(dateKey) {
  const items = notificationsByDate[dateKey] || [];
  notificationsList.innerHTML = items
    .map(
      (n) => `
      <article class="notif-item ${n.type}">
        <div class="notif-icon" aria-hidden="true">${n.icon}</div>
        <div class="notif-body">
          <h3>${n.title}</h3>
          <p>${n.desc}</p>
          <span class="notif-time">${n.time}</span>
        </div>
      </article>
    `
    )
    .join("");
}

dateTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    dateTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    renderNotifications(tab.dataset.date);
  });
});

// Comparativa de 3 rutas + mapa de seguridad
const safetyRouteCards = document.querySelectorAll("[data-safety-route]");
const safetyMapCaption = document.getElementById("safety-map-caption");

const safetyCaptions = {
  principal: "Ruta principal (Av. Palacios): presenta obra en curso y demora estimada de +10 min.",
  alterna1: "Ruta alterna segura (Malecón Iluminado): 100% iluminada, cámaras municipales y sin obras.",
  alterna2: "Otra ruta alterna (Corredor Expreso Norte): 22 min por carril segregado y parada vigilada."
};

safetyRouteCards.forEach((card) => {
  card.addEventListener("click", () => {
    const key = card.dataset.safetyRoute;
    safetyRouteCards.forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
    safetyMapCaption.textContent = safetyCaptions[key];

    const pMain = document.getElementById("safety-svg-principal");
    const pAlt1 = document.getElementById("safety-svg-alterna1");
    const pAlt2 = document.getElementById("safety-svg-alterna2");

    pMain.setAttribute("stroke-width", key === "principal" ? "8" : "4");
    pMain.setAttribute("opacity", key === "principal" ? "1" : "0.55");
    pAlt1.setAttribute("stroke-width", key === "alterna1" ? "9" : "5");
    pAlt1.setAttribute("stroke", key === "alterna1" ? "#1d4ed8" : "#94a3b8");
    pAlt2.setAttribute("stroke-width", key === "alterna2" ? "9" : "5");
    pAlt2.setAttribute("stroke", key === "alterna2" ? "#f97316" : "#94a3b8");
  });
});

// ==================== CONTROLES DE ZOOM PARA AMBOS MAPAS ====================
const zoomLevels = { main: 1, safety: 1 };

document.querySelectorAll(".map-ctrl-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mapKey = btn.dataset.map;
    const action = btn.dataset.action;

    if (action === "zoom-in") zoomLevels[mapKey] = Math.min(1.6, zoomLevels[mapKey] + 0.15);
    if (action === "zoom-out") zoomLevels[mapKey] = Math.max(0.85, zoomLevels[mapKey] - 0.15);
    if (action === "reset") zoomLevels[mapKey] = 1;

    const cameraId = mapKey === "main" ? "main-map-camera" : "safety-map-camera";
    document.getElementById(cameraId).style.transform = `scale(${zoomLevels[mapKey]})`;
  });
});

// ==================== PANTALLA 3: TIEMPO Y FILTROS ====================
const altRoutesCatalog = [
  {
    name: "Alterna A — Av. Sol Directa",
    time: 25,
    cost: 2.8,
    vehicle: "bus-accesible",
    vehicleLabel: "Bus accesible (Silla de ruedas)",
    note: "Rampa automática, baja ocupación y paraderos iluminados."
  },
  {
    name: "Alterna B — Corredor Expreso Norte",
    time: 19,
    cost: 3.2,
    vehicle: "corredor",
    vehicleLabel: "Corredor expreso",
    note: "Carril exclusivo sin cruces congestionados."
  },
  {
    name: "Alterna C — Ruta Económica Sur",
    time: 33,
    cost: 1.8,
    vehicle: "bus-regular",
    vehicleLabel: "Bus urbano regular",
    note: "Tarifa más baja con paradas cada 3 cuadras."
  },
  {
    name: "Alterna D — Minibús Costanera Rápida",
    time: 21,
    cost: 3.5,
    vehicle: "minibus",
    vehicleLabel: "Minibús rápido",
    note: "Salida cada 5 min y vista al malecón."
  },
  {
    name: "Alterna E — Bus Accesible Parque Central",
    time: 28,
    cost: 2.4,
    vehicle: "bus-accesible",
    vehicleLabel: "Bus accesible (Silla de ruedas)",
    note: "Piso bajo continuo, conexión directa al Centro."
  },
  {
    name: "Alterna F — Expreso Nocturno Seguro",
    time: 23,
    cost: 4.5,
    vehicle: "corredor",
    vehicleLabel: "Corredor expreso",
    note: "Monitoreo GPS y paradas vigiladas."
  }
];

const extraAltRoutes = [
  {
    name: "Alterna G — Línea Verde Integrada",
    time: 27,
    cost: 2.2,
    vehicle: "bus-accesible",
    vehicleLabel: "Bus accesible (Silla de ruedas)",
    note: "Nueva ruta alterna sin desvíos por Av. Palacios."
  },
  {
    name: "Alterna H — Minibús Directo Express",
    time: 17,
    cost: 4.0,
    vehicle: "minibus",
    vehicleLabel: "Minibús rápido",
    note: "La opción más veloz en horas de alta demanda."
  }
];

let loadedExtraRoutes = false;

const filterTime = document.getElementById("filter-time");
const filterCost = document.getElementById("filter-cost");
const filterVehicle = document.getElementById("filter-vehicle");
const filterTimeVal = document.getElementById("filter-time-val");
const filterCostVal = document.getElementById("filter-cost-val");
const btnResetFilters = document.getElementById("btn-reset-filters");
const btnSearchMore = document.getElementById("btn-search-more");
const filteredRoutesList = document.getElementById("filtered-routes-list");
const resultsCount = document.getElementById("results-count");

function renderFilteredRoutes() {
  const maxTime = Number(filterTime.value);
  const maxCost = Number(filterCost.value);
  const selectedVehicle = filterVehicle.value;

  filterTimeVal.textContent = `${maxTime} min`;
  filterCostVal.textContent = `S/ ${maxCost.toFixed(2)}`;

  const pool = loadedExtraRoutes ? [...altRoutesCatalog, ...extraAltRoutes] : altRoutesCatalog;
  const matches = pool.filter(
    (r) =>
      r.time <= maxTime &&
      r.cost <= maxCost &&
      (selectedVehicle === "todos" || r.vehicle === selectedVehicle)
  );

  resultsCount.textContent = `${matches.length} rutas encontradas`;

  if (matches.length === 0) {
    filteredRoutesList.innerHTML = `
      <p style="color:#64748b; font-style:italic;">
        No hay rutas con ese filtro exacto. Aumenta el tiempo o costo máximo para ver más opciones.
      </p>
    `;
    return;
  }

  filteredRoutesList.innerHTML = matches
    .map(
      (r) => `
      <article class="filtered-route-item">
        <h3>${r.name}</h3>
        <p>${r.note}</p>
        <div class="filtered-meta">
          <span>⏱ ${r.time} min</span>
          <span class="price-tag">S/ ${r.cost.toFixed(2)}</span>
          <span class="badge-blue">${r.vehicleLabel}</span>
        </div>
      </article>
    `
    )
    .join("");
}

filterTime.addEventListener("input", renderFilteredRoutes);
filterCost.addEventListener("input", renderFilteredRoutes);
filterVehicle.addEventListener("change", renderFilteredRoutes);

btnSearchMore.addEventListener("click", () => {
  loadedExtraRoutes = true;
  btnSearchMore.textContent = "Más rutas alternas cargadas ✓";
  renderFilteredRoutes();
});

btnResetFilters.addEventListener("click", () => {
  filterTime.value = 35;
  filterCost.value = 4;
  filterVehicle.value = "todos";
  renderFilteredRoutes();
});

// ==================== INICIALIZACIÓN ====================
renderPaymentStep(3);
renderCostRoutes();
renderNotifications("hoy");
renderFilteredRoutes();
