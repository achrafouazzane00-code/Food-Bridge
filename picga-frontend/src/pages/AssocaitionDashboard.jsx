import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "../api/axios";
import AppFooter from "../components/AppFooter";

// ====== Palette ====================================================
const C = {
  red: "#C8312B",
  redDeep: "#8E1F1B",
  redSoft: "#F2C9C5",
  beige: "#F5EDE0",
  beigeDeep: "#E8DAC2",
  cream: "#FBF7F0",
  white: "#FFFFFF",
  black: "#0E0E10",
  ink: "#1C1C1F",
  muted: "#6B6B72",
  line: "rgba(14,14,16,0.08)",
  green: "#3E8E5A",
  amber: "#D89B2A",
  blue: "#3B6FB3",
};

// ====== Mini SVG icônes (monochromes, héritent currentColor) =======
const Icon = ({ name, size = 20, stroke = 1.7 }) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="9" rx="2" />
          <rect x="14" y="3" width="7" height="5" rx="2" />
          <rect x="14" y="12" width="7" height="9" rx="2" />
          <rect x="3" y="16" width="7" height="5" rx="2" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <path d="M20 12v9H4v-9" />
          <path d="M2 7h20v5H2z" />
          <path d="M12 22V7" />
          <path d="M12 7s-3-5-6-3 1 5 6 3zM12 7s3-5 6-3-1 5-6 3z" />
        </svg>
      );
    case "basket":
      return (
        <svg {...common}>
          <path d="M3 9h18l-2 11H5L3 9z" />
          <path d="M8 9l4-6 4 6" />
          <path d="M10 14v2M14 14v2" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
        </svg>
      );
    case "box":
      return (
        <svg {...common}>
          <path d="M3 7l9-4 9 4-9 4-9-4z" />
          <path d="M3 7v10l9 4 9-4V7" />
          <path d="M12 11v10" />
        </svg>
      );
    case "people":
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="3" />
          <path d="M3 20c0-3 3-5 6-5s6 2 6 5" />
          <circle cx="17" cy="8" r="2.5" />
          <path d="M15 20c0-2.5 2-4 4-4" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common}>
          <path d="M9 6l6 6-6 6" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16z" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 17l-5-5 5-5" />
          <path d="M5 12h12" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M4 12l5 5L20 6" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "flame":
      return (
        <svg {...common}>
          <path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4-1 3 3 3 3 0 0-2-1-3 0-5z" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    default:
      return null;
  }
};

// ====== Données mock ===============================================
const SIDEBAR_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "dons", label: "Dons disponibles", icon: "gift" },
  { id: "collectes", label: "Mes collectes", icon: "basket" },
  { id: "offres", label: "Offres livreurs", icon: "truck" },
  { id: "livraisons", label: "Suivi des livraisons", icon: "truck" },
  { id: "aides", label: "Aides & stock", icon: "box" },
  { id: "benef", label: "Bénéficiaires", icon: "people" },
  { id: "profil", label: "Profil", icon: "user" },
  { id: "settings", label: "Paramètres", icon: "settings" },
  { id: "ai", label: "Assistance IA", icon: "spark" },
];

const KPIS = [
  { label: "Dons adoptés", value: 184, delta: "+12%", series: [4, 6, 5, 8, 7, 10, 12, 11, 14, 16, 15, 18], color: C.red },
  { label: "Collectes en cours", value: 23, delta: "+3", series: [10, 12, 9, 11, 14, 13, 15, 16, 14, 17, 18, 23], color: C.amber },
  { label: "Bénéficiaires servis", value: 1268, delta: "+8%", series: [80, 95, 110, 120, 130, 150, 160, 175, 190, 210, 230, 250], color: C.green },
  { label: "Taux de réussite", value: "94%", delta: "+2.1%", series: [70, 72, 75, 78, 80, 83, 85, 87, 89, 91, 93, 94], color: C.blue },
];

const URGENT_DONATIONS = [
  { id: 1, name: "Yaourts nature x40", donor: "Carrefour Market", expires: "Demain", qty: "12 kg" },
  { id: 2, name: "Pain frais", donor: "Boulangerie Marie", expires: "Demain", qty: "8 kg" },
  { id: 3, name: "Salades préparées", donor: "Monoprix", expires: "2 jours", qty: "5 kg" },
  { id: 4, name: "Fromage portions", donor: "Lidl", expires: "2 jours", qty: "6 kg" },
  { id: 5, name: "Plats cuisinés", donor: "Sodexo", expires: "3 jours", qty: "20 kg" },
  { id: 6, name: "Légumes mélangés", donor: "Marché Bio", expires: "3 jours", qty: "15 kg" },
  { id: 7, name: "Fruits saison", donor: "Auchan", expires: "4 jours", qty: "18 kg" },
];

const CURRENT_COLLECTIONS = [
  { id: "C-1042", item: "Pâtes & riz - 30 kg", driver: "Karim B.", status: "En route" },
  { id: "C-1041", item: "Produits laitiers - 18 kg", driver: "Sophie L.", status: "Préparation" },
  { id: "C-1040", item: "Conserves - 45 kg", driver: "Marc D.", status: "Livré" },
  { id: "C-1039", item: "Pain & viennoiseries", driver: "Yasmine F.", status: "En route" },
];

const AVAILABLE_DONATIONS = [
  { id: "D-201", name: "Légumes frais - 25 kg", donor: "Marché Central", distance: "1.2 km" },
  { id: "D-202", name: "Plats préparés - 30 portions", donor: "Hôtel Royal", distance: "2.8 km" },
  { id: "D-203", name: "Boulangerie - 12 kg", donor: "Le Fournil", distance: "0.9 km" },
];

const STOCK = [
  { label: "Céréales", value: 320, color: C.red },
  { label: "Laitiers", value: 145, color: C.amber },
  { label: "Légumes", value: 210, color: C.green },
  { label: "Conserves", value: 180, color: C.blue },
  { label: "Boissons", value: 95, color: C.redDeep },
];

// ====== Helpers graphiques (SVG pur) ==============================
const Sparkline = ({ data, color = C.red, w = 120, h = 38 }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / (max - min || 1)) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");
  const area = `0,${h} ${pts} ${w},${h}`;
  const id = `g-${Math.random().toString(36).slice(2, 7)}`;
  return (
    <svg width={w} height={h}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const MultiLineChart = ({ series, labels, height = 220 }) => {
  const w = 560;
  const h = height;
  const pad = { l: 32, r: 16, t: 16, b: 24 };
  const allVals = series.flatMap((s) => s.data);
  const max = Math.max(...allVals) * 1.1;
  const min = 0;
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const xStep = innerW / (labels.length - 1);
  const yFor = (v) => pad.t + innerH - ((v - min) / (max - min || 1)) * innerH;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ overflow: "visible" }}>
      {/* grille */}
      {[0, 1, 2, 3, 4].map((i) => {
        const y = pad.t + (innerH / 4) * i;
        return <line key={i} x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke={C.line} />;
      })}
      {/* labels x */}
      {labels.map((l, i) => (
        <text key={l} x={pad.l + xStep * i} y={h - 6} fontSize="10" fill={C.muted} textAnchor="middle">
          {l}
        </text>
      ))}
      {/* courbes */}
      {series.map((s, idx) => {
        const id = `ml-${idx}-${Math.random().toString(36).slice(2, 6)}`;
        const pts = s.data.map((v, i) => `${pad.l + xStep * i},${yFor(v)}`).join(" ");
        const area = `${pad.l},${pad.t + innerH} ${pts} ${pad.l + innerW},${pad.t + innerH}`;
        return (
          <g key={s.name}>
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={area} fill={`url(#${id})`} />
            <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {s.data.map((v, i) => (
              <circle key={i} cx={pad.l + xStep * i} cy={yFor(v)} r="3" fill={C.white} stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

// ====== Carte tilt 3D ==============================================
const Tilt = ({ children, intensity = 8, style, className }) => {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * intensity).toFixed(2)}deg) rotateY(${(x * intensity).toFixed(2)}deg) translateZ(0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
  };
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{
        transition: "transform 400ms cubic-bezier(.2,.8,.2,1), box-shadow 400ms",
        willChange: "transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ====== Bouton 3D ==================================================
const Btn3D = ({ children, variant = "primary", onClick, style, small }) => {
  const [pressed, setPressed] = useState(false);
  const palette =
    variant === "primary"
      ? { bg: `linear-gradient(180deg, ${C.red}, ${C.redDeep})`, fg: C.white, shadow: "0 10px 24px -8px rgba(200,49,43,.55)" }
      : variant === "ghost"
      ? { bg: `linear-gradient(180deg, ${C.white}, ${C.cream})`, fg: C.ink, shadow: "0 10px 24px -10px rgba(0,0,0,.18)" }
      : { bg: `linear-gradient(180deg, ${C.black}, #2a2a2e)`, fg: C.white, shadow: "0 10px 24px -10px rgba(0,0,0,.5)" };
  return (
    <button
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onClick={onClick}
      style={{
        border: "1px solid rgba(255,255,255,.18)",
        background: palette.bg,
        color: palette.fg,
        padding: small ? "8px 14px" : "12px 18px",
        borderRadius: 14,
        fontSize: small ? 13 : 14,
        fontWeight: 600,
        letterSpacing: 0.2,
        cursor: "pointer",
        boxShadow: pressed
          ? `inset 0 2px 6px rgba(0,0,0,.25), 0 2px 6px rgba(0,0,0,.1)`
          : `${palette.shadow}, inset 0 1px 0 rgba(255,255,255,.25)`,
        transform: pressed ? "translateY(1px) scale(.99)" : "translateY(0) scale(1)",
        transition: "all 180ms cubic-bezier(.2,.8,.2,1)",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...style,
      }}
    >
      {children}
    </button>
  );
};

// ====== Carte verre ================================================
const Card = ({ children, style, padding = 20 }) => (
  <div
    style={{
      background: `linear-gradient(180deg, rgba(255,255,255,.92), rgba(255,255,255,.78))`,
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      border: `1px solid ${C.line}`,
      borderRadius: 22,
      padding,
      boxShadow: "0 1px 0 rgba(255,255,255,.6) inset, 0 18px 40px -24px rgba(0,0,0,.18)",
      ...style,
    }}
  >
    {children}
  </div>
);

const formatDonTitle = (don) => don.typeAliment || don.name || "Don alimentaire";
const formatDonQuantity = (don) => [don.quantite, don.unite].filter(Boolean).join(" ") || don.qty || "Quantite non precisee";
const formatDonMeta = (don) => `${don.nomDonateur || don.donor || "Donateur inconnu"} - ${don.localisation || don.distance || "Localisation non precisee"}`;
const formatDonExpiry = (don) => don.datePeremption ? `Expire le ${new Date(don.datePeremption).toLocaleDateString("fr-FR")}` : don.expires || "Date non precisee";
const textOf = (value) => String(value ?? "").toLowerCase();
const itemMatchesSearch = (item, query) => !query || JSON.stringify(item ?? {}).toLowerCase().includes(query.toLowerCase());
const isDonUrgent = (don) => {
  if (!don.datePeremption) return false;
  const daysLeft = (new Date(don.datePeremption).getTime() - Date.now()) / 86400000;
  return daysLeft <= 3;
};

const CardTools = ({ searchValue, onSearchChange, filterValue, onFilterChange, filters = [{ value: "all", label: "Tous" }] }) => (
  <div style={{ display: "grid", gridTemplateColumns: "minmax(160px, 1fr) 150px", gap: 10, marginTop: 12 }}>
    <input
      value={searchValue}
      onChange={(e) => onSearchChange(e.target.value)}
      placeholder="Rechercher..."
      style={{
        minHeight: 38,
        borderRadius: 12,
        border: `1px solid ${C.line}`,
        background: C.white,
        padding: "0 12px",
        color: C.ink,
        fontSize: 13,
        fontWeight: 600,
        outline: "none",
      }}
    />
    <select
      value={filterValue}
      onChange={(e) => onFilterChange(e.target.value)}
      style={{
        minHeight: 38,
        borderRadius: 12,
        border: `1px solid ${C.line}`,
        background: C.white,
        padding: "0 10px",
        color: C.ink,
        fontSize: 13,
        fontWeight: 700,
        outline: "none",
      }}
    >
      {filters.map((filter) => (
        <option key={filter.value} value={filter.value}>{filter.label}</option>
      ))}
    </select>
  </div>
);

// ====== COMPONENT PRINCIPAL ========================================
export default function AssociationDashboard() {
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState("dashboard");
  const [mounted, setMounted] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [aideForm, setAideForm] = useState({
    idBeneficiaire: "",
    lignes: [{ nomProduit: "", quantite: "" }],
  });
  const [cardFilters, setCardFilters] = useState({
    statsSearch: "",
    statsFilter: "all",
    offresSearch: "",
    offresFilter: "all",
    donsSearch: "",
    donsFilter: "all",
    activitySearch: "",
    activityFilter: "all",
    deliveredSearch: "",
    deliveredFilter: "all",
    aidesSearch: "",
    aidesFilter: "all",
    stockSearch: "",
    stockFilter: "all",
    collectesStockSearch: "",
    collectesStockFilter: "all",
  });

  useEffect(() => {
    // Injecte la police Mrs Saint Delafield
    const id = "fb-mrs-saint";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Inter:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const loadAssociationDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [dashRes] = await Promise.all([
        api.get("/association/dashboard"),
      ]);
      setDashboard(dashRes.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger le tableau de bord association");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssociationDashboard();
  }, [loadAssociationDashboard]);

  const association = dashboard?.association || {};
  const donsValides = dashboard?.donsValides || [];
  const donsAdoptes = dashboard?.donsAdoptes || [];
  const collectes = dashboard?.collectes || [];
  const aidesAlimentaires = dashboard?.aidesAlimentaires || [];
  const offresLivraison = dashboard?.offresLivraison || [];
  const stock = dashboard?.stockAlimentaire?.produitsStock || [];
  const beneficiaires = dashboard?.beneficiaires || [];
  const kpis = [
    { label: "Dons adoptés", value: dashboard?.totalDonsAdoptes ?? 0, delta: "", series: [dashboard?.totalDonsAdoptes ?? 0], color: C.red },
    { label: "Collectes en cours", value: dashboard?.totalCollectesEnCours ?? 0, delta: "", series: [dashboard?.totalCollectesEnCours ?? 0], color: C.amber },
    { label: "Bénéficiaires servis", value: association?.listeBeneficieres ? association.listeBeneficieres.split(",").filter(Boolean).length : 0, delta: "", series: [association?.listeBeneficieres ? association.listeBeneficieres.split(",").filter(Boolean).length : 0], color: C.green },
    { label: "Taux de réussite", value: `${collectes.length ? Math.round((dashboard?.totalCollectesTerminees ?? 0) / collectes.length * 100) : 0}%`, delta: "", series: [collectes.length ? Math.round((dashboard?.totalCollectesTerminees ?? 0) / collectes.length * 100) : 0], color: C.blue },
  ];
  const urgentDonations = donsValides.slice(0, 7);
  const pendingCollections = collectes.filter((c) => c.statutCollecte === "En_cours_de_recherche_livreur");
  const currentCollections = collectes.filter((c) => c.statutCollecte !== "En_cours_de_recherche_livreur").slice(0, 4);
  const collectesAEntrerStock = collectes.filter((c) =>
    ["Complétée", "Completee", "ComplÃ©tÃ©e"].includes(c.statutCollecte)
    && !["Livré", "Livre", "LivrÃ©"].includes(c.statutDon)
  );
  const offresEnAttente = offresLivraison.filter((o) => o.statutOffreLivraison === "EN_ATTENTE");
  const availableDonations = donsValides;
  const stockBars = stock.map((p) => ({
    label: p.nomProduit,
    value: p.quantiteProduit ?? 0,
    color: C.red,
  }));
  const twelveLabels = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10", "S11", "S12"];
  const collecteSeries = Array.from({ length: 12 }, (_, i) => Math.min(collectes.length, i + 1));
  const collecteDoneSeries = Array.from({ length: 12 }, (_, i) => Math.min(dashboard?.totalCollectesTerminees ?? 0, i + 1));
  const collecteCanceledSeries = Array.from({ length: 12 }, (_, i) => Math.max(0, (collectes.length - (dashboard?.totalCollectesTerminees ?? 0)) - i));
  const adoptedSeries = Array.from({ length: 12 }, (_, i) => Math.min(donsAdoptes.length, i + 1));
  const deliveredSeries = Array.from({ length: 12 }, (_, i) => Math.min(collecteDoneSeries[collecteDoneSeries.length - 1] || 0, i + 1));
  const updateCardFilter = (key, value) => setCardFilters((prev) => ({ ...prev, [key]: value }));
  const filteredKpis = kpis.filter((k) => {
    const matches = itemMatchesSearch(k, cardFilters.statsSearch);
    if (cardFilters.statsFilter === "positive") return matches && Number.parseFloat(k.value) > 0;
    return matches;
  });
  const filteredOffres = offresEnAttente.filter((offre) => {
    const matches = itemMatchesSearch(offre, cardFilters.offresSearch);
    if (cardFilters.offresFilter === "free") return matches && Number(offre.prixLivraison) === 0;
    if (cardFilters.offresFilter === "paid") return matches && Number(offre.prixLivraison) > 0;
    return matches;
  });
  const filteredDonations = availableDonations.filter((don) => {
    const matches = itemMatchesSearch(don, cardFilters.donsSearch);
    if (cardFilters.donsFilter === "urgent") return matches && isDonUrgent(don);
    if (cardFilters.donsFilter === "fresh") return matches && !isDonUrgent(don);
    return matches;
  });
  const filteredAides = aidesAlimentaires.filter((aide) => {
    const matches = itemMatchesSearch(aide, cardFilters.aidesSearch);
    if (cardFilters.aidesFilter === "all") return matches;
    return matches && textOf(aide.statut) === cardFilters.aidesFilter.toLowerCase();
  });
  const filteredStockBars = stockBars.filter((item) => {
    const matches = itemMatchesSearch(item, cardFilters.stockSearch);
    if (cardFilters.stockFilter === "low") return matches && Number(item.value) <= 5;
    if (cardFilters.stockFilter === "available") return matches && Number(item.value) > 0;
    return matches;
  });
  const filteredCollectesAEntrerStock = collectesAEntrerStock.filter((collecte) => itemMatchesSearch(collecte, cardFilters.collectesStockSearch));

  const associationId = association.idUtilisateur;

  const adopterEtDemanderCollecte = async (don) => {
    try {
      if (!associationId) throw new Error("Association introuvable");
      await api.put(`/don/${don.idDon}/adopter/${associationId}`);
      await api.post(`/collecte`, {
        idAssociation: associationId,
        idDon: don.idDon,
        quantitePrevue: don.quantite,
        pointsCollecte: 0,
        notes: "Demande de collecte créée depuis le tableau de bord association",
      });
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Impossible d'adopter le don ou de créer la collecte");
    }
  };

  const demanderCollecte = async (don) => {
    try {
      if (!associationId) throw new Error("Association introuvable");
      await api.post(`/collecte`, {
        idAssociation: associationId,
        idDon: don.idDon,
        quantitePrevue: don.quantite,
        pointsCollecte: 0,
        notes: "Demande de collecte créée depuis le tableau de bord association",
      });
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Impossible de créer la demande de collecte");
    }
  };

  const accepterOffre = async (offre) => {
    try {
      await api.put(`/offre-livraison/${offre.idOffreLivraison}/accepter`);
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Impossible d'accepter l'offre");
    }
  };

  const entrerCollecteEnStock = async (collecte) => {
    try {
      await api.post(`/stock/collecte/${collecte.idCollecte}/entrer`);
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Impossible d'entrer la collecte en stock");
    }
  };

  const creerStockAssociation = async () => {
    try {
      if (!associationId) throw new Error("Association introuvable");
      await api.post("/stock", { idAssociation: associationId });
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Impossible de creer le stock alimentaire");
    }
  };

  const updateAideLine = (index, field, value) => {
    setAideForm((prev) => ({
      ...prev,
      lignes: prev.lignes.map((line, i) => (i === index ? { ...line, [field]: value } : line)),
    }));
  };

  const addAideLine = () => {
    setAideForm((prev) => ({ ...prev, lignes: [...prev.lignes, { nomProduit: "", quantite: "" }] }));
  };

  const removeAideLine = (index) => {
    setAideForm((prev) => ({
      ...prev,
      lignes: prev.lignes.length === 1 ? prev.lignes : prev.lignes.filter((_, i) => i !== index),
    }));
  };

  const creerAideAlimentaire = async () => {
    try {
      if (!associationId) throw new Error("Association introuvable");
      if (!aideForm.idBeneficiaire) throw new Error("Choisissez un beneficiaire");

      const lignes = aideForm.lignes
        .filter((line) => line.nomProduit && Number(line.quantite) > 0)
        .map((line) => {
          const produit = stock.find((p) => p.nomProduit === line.nomProduit);
          return {
            nomProduit: line.nomProduit,
            quantite: Number(line.quantite),
            unite: produit?.uniteProduit || "",
          };
        });

      if (!lignes.length) throw new Error("Ajoutez au moins un produit");

      await api.post("/aides/creer", {
        idAssociation: associationId,
        idBeneficiaire: Number(aideForm.idBeneficiaire),
        lignes,
      });

      setAideForm({ idBeneficiaire: "", lignes: [{ nomProduit: "", quantite: "" }] });
      setMessage("Aide alimentaire creee et stock decremente");
      await loadAssociationDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || err.message || "Impossible de creer l'aide alimentaire");
    }
  };
  const sidebarW = expanded ? 240 : 78;

  return (
    <div
      style={{
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        color: C.ink,
        background: `radial-gradient(1200px 600px at -10% -20%, ${C.redSoft} 0%, transparent 60%),
                     radial-gradient(1000px 500px at 110% 10%, ${C.beigeDeep} 0%, transparent 55%),
                     linear-gradient(180deg, ${C.cream}, ${C.beige})`,
        display: "flex",
        alignItems: "stretch",
        overflowX: "hidden",
      }}
    >
      {/* ============== SIDEBAR ============== */}
      <aside
        style={{
          width: sidebarW,
          flexShrink: 0,
          transition: "width 500ms cubic-bezier(.2,.8,.2,1)",
          padding: "22px 14px",
          position: "relative",
          minHeight: "100vh",
          alignSelf: "stretch",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          background: `linear-gradient(180deg, rgba(255,255,255,.85), rgba(255,255,255,.65))`,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRight: `1px solid ${C.line}`,
          zIndex: 5,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 6px" }}>
          <div
            style={{
              fontFamily: "'Mrs Saint Delafield', cursive",
              color: C.red,
              fontSize: 40,
              lineHeight: 1,
              transition: "font-size 400ms ease",
              textShadow: "0 2px 6px rgba(200,49,43,.18)",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            Food Bridge
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? "Réduire" : "Étendre"}
            style={{
              width: 28,
              height: 28,
              borderRadius: 10,
              border: `1px solid ${C.line}`,
              background: C.white,
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              color: C.ink,
              boxShadow: "0 4px 10px -4px rgba(0,0,0,.15)",
              transition: "transform 300ms",
              transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
              flexShrink: 0,
            }}
          >
            <Icon name="chevron" size={16} />
          </button>
        </div>

        {/* Menu */}
        <nav style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
          {SIDEBAR_ITEMS.map((it, i) => {
            const isActive = active === it.id;
            return (
              <button
                key={it.id}
                onClick={() => setActive(it.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 12px",
                  borderRadius: 14,
                  border: "none",
                  cursor: "pointer",
                  color: isActive ? C.white : C.ink,
                  background: isActive
                    ? `linear-gradient(135deg, ${C.red}, ${C.redDeep})`
                    : "transparent",
                  boxShadow: isActive ? "0 10px 22px -10px rgba(200,49,43,.6)" : "none",
                  transform: mounted ? "translateX(0)" : "translateX(-20px)",
                  opacity: mounted ? 1 : 0,
                  transition: `transform 500ms ${i * 40}ms cubic-bezier(.2,.8,.2,1), opacity 500ms ${i * 40}ms, background 250ms`,
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = "rgba(0,0,0,.04)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = "transparent";
                }}
              >
                <span style={{ display: "grid", placeItems: "center", width: 22 }}>
                  <Icon name={it.icon} size={20} />
                </span>
                <span
                  style={{
                    opacity: expanded ? 1 : 0,
                    transform: expanded ? "translateX(0)" : "translateX(-8px)",
                    transition: "opacity 300ms, transform 300ms",
                  }}
                >
                  {it.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", opacity: expanded ? 1 : 0, transition: "opacity 300ms", fontSize: 11, color: C.muted, padding: 8 }}>
          © Food Bridge · v1.0
        </div>
      </aside>

      {/* ============== MAIN ============== */}
      <main style={{ flex: 1, padding: "22px 28px 60px", minWidth: 0 }}>
        {/* ===== Topbar ===== */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 22,
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>Espace association</div>
            <h1 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 700 }}>
              {active === "profil" ? "Profil association" : active === "aides" ? "Aides & stock" : "Tableau de bord"}
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Btn3D variant="ghost" small onClick={() => window.open("https://mail.google.com", "_blank")}>
              <Icon name="mail" size={16} /> Gmail
            </Btn3D>

            <button
              title="Notifications"
              style={iconBtn()}
            >
              <Icon name="bell" size={18} />
              <span style={dotBadge} />
            </button>

            <div
              onClick={() => setActive("profil")}
              title="Ouvrir le profil association"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "6px 12px 6px 6px",
                background: C.white,
                border: `1px solid ${C.line}`,
                borderRadius: 999,
                boxShadow: "0 8px 20px -12px rgba(0,0,0,.18)",
                cursor: "pointer",
                transition: "transform 220ms ease, box-shadow 220ms ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 14px 28px -16px rgba(0,0,0,.28)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 20px -12px rgba(0,0,0,.18)";
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`,
                  color: C.white,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                }}
              >
                AB
              </div>
              <div style={{ lineHeight: 1.1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{association.nomAssociation || association.nom || "Association"}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{association.reponsableSanitaire || "Responsable association"}</div>
              </div>
            </div>

            <Btn3D variant="dark" small onClick={() => alert("Déconnexion")}>
              <Icon name="logout" size={16} /> Déconnexion
            </Btn3D>
          </div>
        </header>

        {(error || message) && (
          <div style={{
            marginBottom: 16,
            padding: 14,
            borderRadius: 16,
            background: error ? "rgba(200,49,43,.12)" : "rgba(62,142,90,.12)",
            color: error ? C.red : C.green,
            border: `1px solid ${error ? C.red : C.green}22`,
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            fontWeight: 700,
          }}>
            <span>{error || message}</span>
            <button onClick={() => { setError(""); setMessage(""); }} style={{ border: "none", background: "transparent", color: "inherit", cursor: "pointer", fontWeight: 900 }}>x</button>
          </div>
        )}

        {active === "profil" ? (
          <AssociationProfile association={association} />
        ) : active === "aides" ? (
          <section style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Tilt intensity={4}>
              <Card style={animIn(mounted, 80)}>
                <ChartHeader title="Gestion des aides alimentaires" subtitle="Creer une aide avec les produits existants du stock" />
                <CardTools
                  searchValue={cardFilters.aidesSearch}
                  onSearchChange={(value) => updateCardFilter("aidesSearch", value)}
                  filterValue={cardFilters.aidesFilter}
                  onFilterChange={(value) => updateCardFilter("aidesFilter", value)}
                  filters={[
                    { value: "all", label: "Toutes" },
                    { value: "preparee", label: "Preparee" },
                    { value: "en_livraison", label: "En livraison" },
                    { value: "livree", label: "Livree" },
                  ]}
                />
                <div style={{ display: "grid", gridTemplateColumns: "minmax(260px, .8fr) 1.2fr", gap: 14, marginTop: 12, alignItems: "start" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>Beneficiaire</label>
                    <select
                      value={aideForm.idBeneficiaire}
                      onChange={(e) => setAideForm((prev) => ({ ...prev, idBeneficiaire: e.target.value }))}
                      style={formInput}
                    >
                      <option value="">Choisir un beneficiaire</option>
                      {beneficiaires.map((b) => (
                        <option key={b.idUtilisateur} value={b.idUtilisateur}>
                          {[b.prenom, b.nom].filter(Boolean).join(" ") || `Beneficiaire #${b.idUtilisateur}`}
                        </option>
                      ))}
                    </select>
                    <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", color: C.muted, fontSize: 12, lineHeight: 1.5 }}>
                      {beneficiaires.length} beneficiaire(s) rattache(s) a votre association.
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {aideForm.lignes.map((line, index) => {
                      const produit = stock.find((p) => p.nomProduit === line.nomProduit);
                      return (
                        <div key={index} style={{ display: "grid", gridTemplateColumns: "1fr 120px auto", gap: 8, alignItems: "end" }}>
                          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>
                            Produit
                            <select value={line.nomProduit} onChange={(e) => updateAideLine(index, "nomProduit", e.target.value)} style={formInput}>
                              <option value="">Produit</option>
                              {stock.map((p) => (
                                <option key={p.idProduit || p.nomProduit} value={p.nomProduit}>
                                  {p.nomProduit} - dispo {p.quantiteProduit} {p.uniteProduit}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>
                            Quantite
                            <input type="number" min="0" max={produit?.quantiteProduit || undefined} value={line.quantite} onChange={(e) => updateAideLine(index, "quantite", e.target.value)} style={formInput} />
                          </label>
                          <Btn3D small variant="ghost" onClick={() => removeAideLine(index)}>Retirer</Btn3D>
                        </div>
                      );
                    })}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Btn3D small variant="ghost" onClick={addAideLine}><Icon name="plus" size={14} /> Ajouter produit</Btn3D>
                      <Btn3D small variant="primary" onClick={creerAideAlimentaire}><Icon name="check" size={14} /> Creer aide</Btn3D>
                    </div>
                    {stock.length === 0 && (
                      <div style={{ padding: 12, borderRadius: 14, background: "rgba(200,49,43,.08)", color: C.red, fontSize: 12, fontWeight: 700 }}>
                        Aucun produit disponible en stock.
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${C.line}` }}>
                  <ChartHeader title="Liste des aides alimentaires" subtitle="Aides creees et statut de livraison" />
                  {filteredAides.length === 0 ? (
                    <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13, marginTop: 10 }}>
                      Aucune aide alimentaire trouvee.
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10, marginTop: 10 }}>
                      {filteredAides.map((aide) => (
                        <div key={aide.idAide} style={{ padding: 12, borderRadius: 14, background: C.white, border: `1px solid ${C.line}` }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                            <strong>Aide #{aide.idAide}</strong>
                            <span style={pill("rgba(216,155,42,.12)", aide.statut === "LIVREE" ? C.green : aide.statut === "EN_LIVRAISON" ? C.blue : C.amber)}>{aide.statut}</span>
                          </div>
                          <div style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>
                            Beneficiaire : {aide.nomBeneficiaire || `#${aide.idBeneficiaire}`}
                          </div>
                          <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                            {aide.lignes?.length || 0} produit(s) {aide.nomLivreur ? `- Livreur : ${aide.nomLivreur}` : ""}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </Tilt>

            <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Tilt intensity={4}>
                <Card style={animIn(mounted, 140)}>
                  <ChartHeader title="Stock alimentaire actuel" subtitle="Repartition par categorie (kg)" />
                  <CardTools
                    searchValue={cardFilters.stockSearch}
                    onSearchChange={(value) => updateCardFilter("stockSearch", value)}
                    filterValue={cardFilters.stockFilter}
                    onFilterChange={(value) => updateCardFilter("stockFilter", value)}
                    filters={[
                      { value: "all", label: "Tous" },
                      { value: "available", label: "Disponible" },
                      { value: "low", label: "Stock faible" },
                    ]}
                  />
                  <StockBars data={filteredStockBars} />
                  <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                    {!dashboard?.stockAlimentaire && (
                      <Btn3D small variant="primary" onClick={creerStockAssociation}>Creer le stock</Btn3D>
                    )}
                    <Btn3D small variant="ghost">Exporter</Btn3D>
                    <Btn3D small variant="primary">Gerer le stock</Btn3D>
                  </div>
                </Card>
              </Tilt>

              <Tilt intensity={4}>
                <Card style={animIn(mounted, 200)}>
                  <ChartHeader title="Collectes livrees a integrer" subtitle="Entree automatique du don dans le stock alimentaire" />
                  <CardTools
                    searchValue={cardFilters.collectesStockSearch}
                    onSearchChange={(value) => updateCardFilter("collectesStockSearch", value)}
                    filterValue={cardFilters.collectesStockFilter}
                    onFilterChange={(value) => updateCardFilter("collectesStockFilter", value)}
                  />
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                    {filteredCollectesAEntrerStock.length === 0 && (
                      <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13 }}>
                        Aucune collecte livree en attente d'entree stock.
                      </div>
                    )}
                    {filteredCollectesAEntrerStock.map((c) => (
                      <div
                        key={c.idCollecte}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 10,
                          alignItems: "center",
                          padding: 12,
                          borderRadius: 14,
                          background: C.white,
                          border: `1px solid ${C.line}`,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>Collecte #{c.idCollecte} - Don #{c.idDon}</div>
                          <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                            {c.typeAliment} - {c.quantiteReelle || c.quantitePrevue} {c.unite || ""} - {c.localisation}
                          </div>
                        </div>
                        <Btn3D small variant="primary" onClick={() => entrerCollecteEnStock(c)}>Entrer en stock</Btn3D>
                      </div>
                    ))}
                  </div>
                </Card>
              </Tilt>
            </section>
          </section>
        ) : (
          <>
        {/* ===== Hero strip ===== */}
        <Tilt intensity={4}>
          <div
            style={{
              position: "relative",
              borderRadius: 26,
              padding: "26px 28px",
              overflow: "hidden",
              color: C.white,
              background: `linear-gradient(135deg, ${C.redDeep} 0%, ${C.red} 55%, #E2725B 100%)`,
              boxShadow: "0 30px 60px -30px rgba(200,49,43,.55)",
              border: "1px solid rgba(255,255,255,.18)",
            }}
          >
            {/* halos */}
            <div style={heroHalo({ top: -80, left: -60, color: "rgba(255,255,255,.18)" })} />
            <div style={heroHalo({ top: -40, right: -80, color: "rgba(0,0,0,.18)", size: 320 })} />

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 18, position: "relative" }}>
              <div>
                <div style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", opacity: 0.85 }}>
                  Bienvenue de retour
                </div>
                <h2 style={{ margin: "6px 0 4px", fontSize: 30, fontWeight: 700 }}>
                  Bonjour {association.nomAssociation || association.nom || "association"}, pret a nourrir des vies aujourd'hui ?
                </h2>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
                  <span style={pill(C.white, C.redDeep)}>
                    <Icon name="check" size={14} /> {association.statutValidation || "Association"}ée
                  </span>
                  <span style={pill("rgba(255,255,255,.18)", C.white, "rgba(255,255,255,.35)")}>
                    <Icon name="flame" size={14} /> {urgentDonations.length} dons urgents a adopter
                  </span>
                  <span style={pill("rgba(255,255,255,.18)", C.white, "rgba(255,255,255,.35)")}>
                    <Icon name="clock" size={14} /> {dashboard?.totalCollectesEnCours ?? 0} collectes en cours
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <Btn3D variant="ghost">
                  <Icon name="plus" size={16} /> Nouvelle collecte
                </Btn3D>
                <Btn3D variant="dark">
                  <Icon name="spark" size={16} /> Assistance IA
                </Btn3D>
              </div>
            </div>
          </div>
        </Tilt>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
            gap: 16,
            marginTop: 22,
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Tilt intensity={4}>
              <Card style={animIn(mounted, 80)}>
                <ChartHeader title="Statistiques" subtitle="Vue rapide de votre association" />
                <CardTools
                  searchValue={cardFilters.statsSearch}
                  onSearchChange={(value) => updateCardFilter("statsSearch", value)}
                  filterValue={cardFilters.statsFilter}
                  onFilterChange={(value) => updateCardFilter("statsFilter", value)}
                  filters={[{ value: "all", label: "Toutes" }, { value: "positive", label: "Actives" }]}
                />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginTop: 12 }}>
                  {filteredKpis.map((k, i) => (
                    <div
                      key={k.label}
                      style={{
                        padding: 13,
                        borderRadius: 16,
                        background: `linear-gradient(180deg, ${C.white}, ${C.cream})`,
                        border: `1px solid ${C.line}`,
                        boxShadow: "0 12px 26px -22px rgba(0,0,0,.28)",
                        ...animIn(mounted, i * 60),
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <div>
                          <div style={{ fontSize: 11, color: C.muted, fontWeight: 700 }}>{k.label}</div>
                          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 5 }}>{k.value}</div>
                        </div>
                        <Sparkline data={k.series} color={k.color} w={86} h={32} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Tilt>

            <Tilt intensity={4}>
              <Card style={animIn(mounted, 160)}>
                <ChartHeader title="Offres de livraison recues" subtitle="Acceptez une offre parmi les propositions des livreurs" />
                <CardTools
                  searchValue={cardFilters.offresSearch}
                  onSearchChange={(value) => updateCardFilter("offresSearch", value)}
                  filterValue={cardFilters.offresFilter}
                  onFilterChange={(value) => updateCardFilter("offresFilter", value)}
                  filters={[{ value: "all", label: "Toutes" }, { value: "free", label: "Gratuites" }, { value: "paid", label: "Payantes" }]}
                />
                {filteredOffres.length === 0 ? (
                  <div style={{ padding: 14, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13, marginTop: 10 }}>
                    Aucune offre ne correspond aux filtres.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
                    {filteredOffres.map((offre) => (
                      <div key={offre.idOffreLivraison} style={{ padding: 15, borderRadius: 16, background: C.white, border: `1px solid ${C.line}`, boxShadow: "0 12px 28px -22px rgba(0,0,0,.24)", display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 14 }}>{offre.aide ? `Aide #${offre.aide}` : `Collecte #${offre.collecte}`}</div>
                            <div style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{offre.typeAliment || "Don"} - {offre.quantitePrevue || "-"} {offre.unite || ""}</div>
                          </div>
                          <span style={pill("rgba(216,155,42,.12)", C.amber)}>EN_ATTENTE</span>
                        </div>
                        <div style={{ color: C.ink, fontSize: 13, lineHeight: 1.5 }}>
                          <strong>{offre.nomLivreur || `Livreur #${offre.livreur}`}</strong><br />
                          Prix : {offre.prixLivraison === 0 ? "Gratuit / acte humanitaire" : `${offre.prixLivraison} EUR`}<br />
                          {offre.dureeEstimee ? `Duree estimee : ${offre.dureeEstimee} min` : "Duree non precisee"}<br />
                          {offre.disponibilite ? `Disponibilite : ${new Date(offre.disponibilite).toLocaleString("fr-FR")}` : "Disponibilite non precisee"}
                        </div>
                        {offre.commentaire && <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{offre.commentaire}</div>}
                        <Btn3D variant="primary" small onClick={() => accepterOffre(offre)}>
                          <Icon name="check" size={15} /> Accepter cette offre
                        </Btn3D>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </Tilt>

            <Tilt intensity={4}>
              <Card style={animIn(mounted, 220)}>
                <ChartHeader title="Dons valides disponibles" subtitle={`${filteredDonations.length} don(s) pret(s) a etre adopte(s)`} />
                <CardTools
                  searchValue={cardFilters.donsSearch}
                  onSearchChange={(value) => updateCardFilter("donsSearch", value)}
                  filterValue={cardFilters.donsFilter}
                  onFilterChange={(value) => updateCardFilter("donsFilter", value)}
                  filters={[{ value: "all", label: "Tous" }, { value: "urgent", label: "Urgents" }, { value: "fresh", label: "Non urgents" }]}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                  {filteredDonations.length === 0 && (
                    <div style={{ padding: 14, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13 }}>
                      Aucun don valide disponible pour le moment.
                    </div>
                  )}
                  {filteredDonations.map((d) => (
                    <div key={d.idDon || d.id} style={{ padding: 14, borderRadius: 16, background: `linear-gradient(180deg, ${C.white}, ${C.cream})`, border: `1px solid ${C.line}`, boxShadow: "0 12px 26px -20px rgba(0,0,0,.22)", display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 14 }}>{formatDonTitle(d)}</div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{formatDonMeta(d)}</div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{formatDonQuantity(d)} - {formatDonExpiry(d)}</div>
                      </div>
                      <Btn3D variant="primary" small onClick={() => adopterEtDemanderCollecte(d)}>Adopter</Btn3D>
                    </div>
                  ))}
                </div>
              </Card>
            </Tilt>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Tilt intensity={5}>
              <Card style={animIn(mounted, 120)}>
                <ChartHeader title="Activite des collectes" subtitle="12 dernieres semaines" />
                <CardTools
                  searchValue={cardFilters.activitySearch}
                  onSearchChange={(value) => updateCardFilter("activitySearch", value)}
                  filterValue={cardFilters.activityFilter}
                  onFilterChange={(value) => updateCardFilter("activityFilter", value)}
                  filters={[{ value: "all", label: "Toutes" }, { value: "planned", label: "Programmees" }, { value: "done", label: "Realisees" }, { value: "canceled", label: "Annulees" }]}
                />
                <MultiLineChart
                  labels={twelveLabels}
                  series={[
                    ...(cardFilters.activityFilter === "all" || cardFilters.activityFilter === "planned" ? [{ name: "Programmees", data: collecteSeries, color: C.red }] : []),
                    ...(cardFilters.activityFilter === "all" || cardFilters.activityFilter === "done" ? [{ name: "Realisees", data: collecteDoneSeries, color: C.black }] : []),
                    ...(cardFilters.activityFilter === "all" || cardFilters.activityFilter === "canceled" ? [{ name: "Annulees", data: collecteCanceledSeries, color: C.amber }] : []),
                  ]}
                />
                <Legend items={[{ c: C.red, l: "Programmees" }, { c: C.black, l: "Realisees" }, { c: C.amber, l: "Annulees" }]} />
              </Card>
            </Tilt>

            <Tilt intensity={5}>
              <Card style={animIn(mounted, 180)}>
                <ChartHeader title="Dons adoptes vs livres" subtitle="Comparatif mensuel" />
                <CardTools
                  searchValue={cardFilters.deliveredSearch}
                  onSearchChange={(value) => updateCardFilter("deliveredSearch", value)}
                  filterValue={cardFilters.deliveredFilter}
                  onFilterChange={(value) => updateCardFilter("deliveredFilter", value)}
                  filters={[{ value: "all", label: "Tous" }, { value: "adopted", label: "Adoptes" }, { value: "delivered", label: "Livres" }]}
                />
                <MultiLineChart
                  labels={twelveLabels}
                  series={[
                    ...(cardFilters.deliveredFilter === "all" || cardFilters.deliveredFilter === "adopted" ? [{ name: "Adoptes", data: adoptedSeries, color: C.red }] : []),
                    ...(cardFilters.deliveredFilter === "all" || cardFilters.deliveredFilter === "delivered" ? [{ name: "Livres", data: deliveredSeries, color: C.green }] : []),
                  ]}
                />
                <Legend items={[{ c: C.red, l: "Adoptes" }, { c: C.green, l: "Livres" }]} />
              </Card>
            </Tilt>
          </div>
        </section>

        <div style={{ display: "none" }}>
        {/* ===== KPIs ===== */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            marginTop: 22,
          }}
        >
          {kpis.map((k, i) => (
            <Tilt key={k.label} intensity={10}>
              <Card style={animIn(mounted, i * 80)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>{k.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{k.value}</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: C.green, fontWeight: 600 }}>{k.delta}</div>
                  </div>
                  <Sparkline data={k.series} color={k.color} />
                </div>
              </Card>
            </Tilt>
          ))}
        </section>

        <section style={{ marginTop: 18 }}>
          <Tilt intensity={4}>
            <Card style={animIn(mounted, 160)}>
              <ChartHeader title="Offres de livraison reçues" subtitle="Acceptez une offre parmi les propositions des livreurs" />
              {offresEnAttente.length === 0 ? (
                <div style={{ padding: 14, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13, marginTop: 10 }}>
                  Aucune offre en attente pour vos collectes.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginTop: 10 }}>
                  {offresEnAttente.map((offre) => (
                    <div key={offre.idOffreLivraison} style={{
                      padding: 15,
                      borderRadius: 16,
                      background: C.white,
                      border: `1px solid ${C.line}`,
                      boxShadow: "0 12px 28px -22px rgba(0,0,0,.24)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>{offre.aide ? `Aide #${offre.aide}` : `Collecte #${offre.collecte}`}</div>
                          <div style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{offre.typeAliment || "Don"} · {offre.quantitePrevue || "-"} {offre.unite || ""}</div>
                        </div>
                        <span style={pill("rgba(216,155,42,.12)", C.amber)}>EN_ATTENTE</span>
                      </div>
                      <div style={{ color: C.ink, fontSize: 13, lineHeight: 1.5 }}>
                        <strong>{offre.nomLivreur || `Livreur #${offre.livreur}`}</strong><br />
                        Prix : {offre.prixLivraison === 0 ? "Gratuit / acte humanitaire" : `${offre.prixLivraison} €`}<br />
                        {offre.dureeEstimee ? `Durée estimée : ${offre.dureeEstimee} min` : "Durée non précisée"}<br />
                        {offre.disponibilite ? `Disponibilité : ${new Date(offre.disponibilite).toLocaleString("fr-FR")}` : "Disponibilité non précisée"}
                      </div>
                      {offre.commentaire && <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.45 }}>{offre.commentaire}</div>}
                      <Btn3D variant="primary" small onClick={() => accepterOffre(offre)}>
                        <Icon name="check" size={15} /> Accepter cette offre
                      </Btn3D>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Tilt>
        </section>

        {/* ===== Charts ===== */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
            gap: 16,
            marginTop: 18,
          }}
        >
          <Tilt intensity={5}>
            <Card style={animIn(mounted, 200)}>
              <ChartHeader title="Activité des collectes" subtitle="12 dernières semaines" />
              <MultiLineChart
                labels={twelveLabels}
                series={[
                  { name: "Programmées", data: collecteSeries, color: C.red },
                  { name: "Réalisées", data: collecteDoneSeries, color: C.black },
                  { name: "Annulées", data: collecteCanceledSeries, color: C.amber },
                ]}
              />
              <Legend items={[{ c: C.red, l: "Programmées" }, { c: C.black, l: "Réalisées" }, { c: C.amber, l: "Annulées" }]} />
            </Card>
          </Tilt>

          <Tilt intensity={5}>
            <Card style={animIn(mounted, 280)}>
              <ChartHeader title="Dons adoptés vs livrés" subtitle="Comparatif mensuel" />
              <MultiLineChart
                labels={twelveLabels}
                series={[
                  { name: "Adoptés", data: adoptedSeries, color: C.red },
                  { name: "Livrés", data: deliveredSeries, color: C.green },
                ]}
              />
              <Legend items={[{ c: C.red, l: "Adoptés" }, { c: C.green, l: "Livrés" }]} />
            </Card>
          </Tilt>
        </section>

        {/* ===== Leaderboard + Collectes ===== */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: 16,
            marginTop: 18,
          }}
        >
          <Tilt intensity={4}>
            <Card style={animIn(mounted, 320)}>
              <ChartHeader title="🔥 Top 7 dons urgents" subtitle="Triés par date de péremption" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                {urgentDonations.map((d, i) => (
                  <div
                    key={d.idDon || d.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "30px 1fr auto auto",
                      gap: 12,
                      alignItems: "center",
                      padding: "10px 12px",
                      borderRadius: 14,
                      background: i < 3 ? `linear-gradient(90deg, ${C.redSoft}55, transparent)` : "rgba(0,0,0,.02)",
                      border: `1px solid ${C.line}`,
                      transition: "transform 250ms",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "translateX(4px)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "translateX(0)")}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 10,
                        background: i < 3 ? C.red : C.black,
                        color: C.white,
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{formatDonTitle(d)}</div>
                      <div style={{ fontSize: 12, color: C.muted }}>{formatDonMeta(d)} - {formatDonQuantity(d)}</div>
                    </div>
                    <span style={pill(C.beige, C.ink)}>
                      <Icon name="clock" size={12} /> {formatDonExpiry(d)}
                    </span>
                    <Btn3D small variant="primary" onClick={() => adopterEtDemanderCollecte(d)}>Adopter + demande de collecte</Btn3D>
                  </div>
                ))}
              </div>
            </Card>
          </Tilt>

          <Tilt intensity={4}>
            <Card style={animIn(mounted, 380)}>
              <ChartHeader title="Collectes en attente de livreur" subtitle="Demandes envoyées, en attente d'une offre" />
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
                {pendingCollections.length === 0 && (
                  <div style={{ padding: 14, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13 }}>
                    Aucune collecte n'est actuellement en attente de livreur.
                  </div>
                )}
                {pendingCollections.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "auto 1fr auto",
                      gap: 12,
                      alignItems: "center",
                      padding: "12px 14px",
                      borderRadius: 14,
                      background: C.white,
                      border: `1px solid ${C.line}`,
                      boxShadow: "0 6px 14px -10px rgba(0,0,0,.18)",
                    }}
                    >
                      <div
                        style={{
                          width: 42,
                          height: 42,
                        borderRadius: 12,
                        background: `linear-gradient(135deg, ${C.beige}, ${C.beigeDeep})`,
                        display: "grid",
                        placeItems: "center",
                        color: C.red,
                      }}
                    >
                      <Icon name="truck" size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.nomAssociation} · Don #{c.idDon}</div>
                      <div style={{ fontSize: 12, color: C.muted }}>
                        Collecte #{c.idCollecte} · {c.localisation} · Quantité prévue : {c.quantitePrevue} · <strong>{c.statutCollecte}</strong>
                      </div>
                    </div>
                    <span
                      style={pill(
                        "#FFF2D9",
                        C.amber
                      )}
                    >
                      En attente
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </Tilt>
        </section>

        <section style={{ marginTop: 18 }}>
          <Tilt intensity={4}>
            <Card style={animIn(mounted, 400)}>
              <ChartHeader title="Gestion des aides alimentaires" subtitle="Creer une aide avec les produits existants du stock" />
              <div style={{ display: "grid", gridTemplateColumns: "minmax(260px, .8fr) 1.2fr", gap: 14, marginTop: 12, alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <label style={{ fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>Beneficiaire</label>
                  <select
                    value={aideForm.idBeneficiaire}
                    onChange={(e) => setAideForm((prev) => ({ ...prev, idBeneficiaire: e.target.value }))}
                    style={formInput}
                  >
                    <option value="">Choisir un beneficiaire</option>
                    {beneficiaires.map((b) => (
                      <option key={b.idUtilisateur} value={b.idUtilisateur}>
                        {[b.prenom, b.nom].filter(Boolean).join(" ") || `Beneficiaire #${b.idUtilisateur}`}
                      </option>
                    ))}
                  </select>
                  <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", color: C.muted, fontSize: 12, lineHeight: 1.5 }}>
                    {beneficiaires.length} beneficiaire(s) rattache(s) a votre association.
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {aideForm.lignes.map((line, index) => {
                    const produit = stock.find((p) => p.nomProduit === line.nomProduit);
                    return (
                      <div key={index} style={{ display: "grid", gridTemplateColumns: "1fr 120px auto", gap: 8, alignItems: "end" }}>
                        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>
                          Produit
                          <select value={line.nomProduit} onChange={(e) => updateAideLine(index, "nomProduit", e.target.value)} style={formInput}>
                            <option value="">Produit</option>
                            {stock.map((p) => (
                              <option key={p.idProduit || p.nomProduit} value={p.nomProduit}>
                                {p.nomProduit} - dispo {p.quantiteProduit} {p.uniteProduit}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: C.muted, fontWeight: 800, textTransform: "uppercase" }}>
                          Quantite
                          <input type="number" min="0" max={produit?.quantiteProduit || undefined} value={line.quantite} onChange={(e) => updateAideLine(index, "quantite", e.target.value)} style={formInput} />
                        </label>
                        <Btn3D small variant="ghost" onClick={() => removeAideLine(index)}>Retirer</Btn3D>
                      </div>
                    );
                  })}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Btn3D small variant="ghost" onClick={addAideLine}><Icon name="plus" size={14} /> Ajouter produit</Btn3D>
                    <Btn3D small variant="primary" onClick={creerAideAlimentaire}><Icon name="check" size={14} /> Creer aide</Btn3D>
                  </div>
                  {stock.length === 0 && (
                    <div style={{ padding: 12, borderRadius: 14, background: "rgba(200,49,43,.08)", color: C.red, fontSize: 12, fontWeight: 700 }}>
                      Aucun produit disponible en stock.
                    </div>
                  )}
                </div>
              </div>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${C.line}` }}>
                <ChartHeader title="Liste des aides alimentaires" subtitle="Aides creees et statut de livraison" />
                {aidesAlimentaires.length === 0 ? (
                  <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13, marginTop: 10 }}>
                    Aucune aide alimentaire creee.
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10, marginTop: 10 }}>
                    {aidesAlimentaires.map((aide) => (
                      <div key={aide.idAide} style={{ padding: 12, borderRadius: 14, background: C.white, border: `1px solid ${C.line}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                          <strong>Aide #{aide.idAide}</strong>
                          <span style={pill("rgba(216,155,42,.12)", aide.statut === "LIVREE" ? C.green : aide.statut === "EN_LIVRAISON" ? C.blue : C.amber)}>{aide.statut}</span>
                        </div>
                        <div style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>
                          Beneficiaire : {aide.nomBeneficiaire || `#${aide.idBeneficiaire}`}
                        </div>
                        <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                          {aide.lignes?.length || 0} produit(s) {aide.nomLivreur ? `- Livreur : ${aide.nomLivreur}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </Tilt>
        </section>

        {/* ===== Dons à adopter + Stock ===== */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 16,
            marginTop: 18,
          }}
        >
          <Tilt intensity={4}>
            <Card style={animIn(mounted, 420)}>
              <ChartHeader title="Dons validés disponibles" subtitle={`${availableDonations.length} don(s) validé(s) prêts à être adoptés`} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 10 }}>
                {availableDonations.length === 0 && (
                  <div style={{ gridColumn: "1 / -1", padding: 14, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13 }}>
                    Aucun don validé disponible pour le moment.
                  </div>
                )}
                {availableDonations.map((d) => (
                  <Tilt key={d.idDon || d.id} intensity={12}>
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 18,
                        background: `linear-gradient(180deg, ${C.white}, ${C.cream})`,
                        border: `1px solid ${C.line}`,
                        boxShadow: "0 14px 30px -18px rgba(0,0,0,.2)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        height: "100%",
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`,
                          color: C.white,
                          display: "grid",
                          placeItems: "center",
                          boxShadow: "0 10px 20px -10px rgba(200,49,43,.6)",
                        }}
                      >
                        <Icon name="gift" size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{formatDonTitle(d)}</div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                          {formatDonMeta(d)}
                        </div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                          Quantite : {formatDonQuantity(d)}
                        </div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                          {formatDonExpiry(d)}
                        </div>
                        {d.description && (
                          <div style={{ fontSize: 12, color: C.muted, marginTop: 4, lineHeight: 1.45 }}>
                            {d.description}
                          </div>
                        )}
                        {d.etatAliment && (
                          <span style={{ ...pill(C.beige, C.ink), marginTop: 8 }}>
                            Etat : {d.etatAliment}
                          </span>
                        )}
                        <div style={{ fontSize: 12, color: C.green, marginTop: 8, fontWeight: 700 }}>
                          Statut : {d.statut}
                        </div>
                      </div>
                      <Btn3D variant="primary" style={{ marginTop: "auto", width: "100%", justifyContent: "center" }} onClick={() => adopterEtDemanderCollecte(d)}>
                        Adopter + demander collecte
                      </Btn3D>
                    </div>
                  </Tilt>
                ))}
              </div>
            </Card>
          </Tilt>

          <Tilt intensity={4}>
            <Card style={animIn(mounted, 480)}>
              <ChartHeader title="Stock alimentaire actuel" subtitle="Répartition par catégorie (kg)" />
              <StockBars data={stockBars} />
              <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                {!dashboard?.stockAlimentaire && (
                  <Btn3D small variant="primary" onClick={creerStockAssociation}>Creer le stock</Btn3D>
                )}
                <Btn3D small variant="ghost">Exporter</Btn3D>
                <div style={{ flexBasis: "100%", marginTop: 12, paddingTop: 14, borderTop: `1px solid ${C.line}` }}>
                  <ChartHeader title="Collectes livrees a integrer" subtitle="Entree automatique du don dans le stock alimentaire" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                    {collectesAEntrerStock.length === 0 && (
                      <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13 }}>
                        Aucune collecte livree en attente d'entree stock.
                      </div>
                    )}
                    {collectesAEntrerStock.map((c) => (
                      <div
                        key={c.idCollecte}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 10,
                          alignItems: "center",
                          padding: 12,
                          borderRadius: 14,
                          background: C.white,
                          border: `1px solid ${C.line}`,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>Collecte #{c.idCollecte} - Don #{c.idDon}</div>
                          <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                            {c.typeAliment} - {c.quantiteReelle || c.quantitePrevue} {c.unite || ""} - {c.localisation}
                          </div>
                        </div>
                        <Btn3D small variant="primary" onClick={() => entrerCollecteEnStock(c)}>Entrer en stock</Btn3D>
                      </div>
                    ))}
                  </div>
                </div>
                <Btn3D small variant="primary">Gérer le stock</Btn3D>
              </div>
            </Card>
          </Tilt>
        </section>
        </div>
          </>
        )}
        <AppFooter style={{ margin: "24px -28px -60px", width: "calc(100% + 56px)" }} />
      </main>
    </div>
  );
}

// ====== Sous-composants ============================================
const AssociationProfile = ({ association }) => {
  const name = association.nomAssociation || association.nom || "Association";
  const initials = String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "AS";
  const details = [
    ["Nom association", association.nomAssociation || name],
    ["Responsable", association.reponsableSanitaire || association.responsableSanitaire || "Non renseigne"],
    ["Email", association.email || "Non renseigne"],
    ["Telephone", association.telephone || "Non renseigne"],
    ["Adresse", association.adresse || "Non renseignee"],
    ["Ville", association.ville || "Non renseignee"],
    ["Code postal", association.codePostal || "Non renseigne"],
    ["SIRET", association.siret || "Non renseigne"],
    ["Capacite stockage", association.capaciteDeStockage ? `${association.capaciteDeStockage}` : "Non renseignee"],
    ["Date inscription", association.dateInscription || "Non renseignee"],
    ["Date validation", association.dateValidation || "Non renseignee"],
    ["Statut compte", association.statut || "Non renseigne"],
  ];

  return (
    <section style={{ display: "grid", gridTemplateColumns: "minmax(280px, 360px) minmax(0, 1fr)", gap: 18, alignItems: "start" }}>
      <Tilt intensity={6}>
        <Card padding={24} style={{ textAlign: "center", overflow: "hidden", position: "relative" }}>
          <div style={{
            position: "absolute",
            inset: "0 0 auto 0",
            height: 88,
            background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`,
          }} />
          <div style={{
            position: "relative",
            width: 116,
            height: 116,
            borderRadius: "50%",
            margin: "34px auto 16px",
            background: C.white,
            color: C.red,
            display: "grid",
            placeItems: "center",
            fontSize: 34,
            fontWeight: 800,
            border: "6px solid rgba(255,255,255,.9)",
            boxShadow: "0 18px 34px -22px rgba(0,0,0,.38)",
          }}>
            {initials}
          </div>
          <h2 style={{ margin: "0 0 6px", fontSize: 25, color: C.ink }}>{name}</h2>
          <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.5 }}>{association.email || "Email non renseigne"}</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <span style={pill("rgba(200,49,43,.10)", C.red, "rgba(200,49,43,.20)")}>
              <Icon name="check" size={14} /> {association.statutValidation || "Validation"}
            </span>
          </div>
        </Card>
      </Tilt>

      <Tilt intensity={3}>
        <Card padding={24}>
          <ChartHeader title="Profil association" subtitle="Informations principales de votre session association" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginTop: 16 }}>
            {details.map(([label, value]) => (
              <div key={label} style={{
                padding: 14,
                borderRadius: 14,
                background: "rgba(0,0,0,.03)",
                border: `1px solid ${C.line}`,
                minWidth: 0,
              }}>
                <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: .5 }}>{label}</div>
                <div style={{ marginTop: 6, color: C.ink, fontSize: 14, fontWeight: 700, overflowWrap: "anywhere" }}>{value}</div>
              </div>
            ))}
          </div>
        </Card>
      </Tilt>
    </section>
  );
};

const ChartHeader = ({ title, subtitle }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 4 }}>
    <div>
      <div style={{ fontSize: 15, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{subtitle}</div>
    </div>
  </div>
);

const Legend = ({ items }) => (
  <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
    {items.map((it) => (
      <div key={it.l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}>
        <span style={{ width: 10, height: 10, borderRadius: 3, background: it.c, boxShadow: `0 2px 6px ${it.c}55` }} />
        {it.l}
      </div>
    ))}
  </div>
);

const StockBars = ({ data }) => {
  if (!data.length) {
    return (
      <div style={{ padding: 12, borderRadius: 14, background: "rgba(0,0,0,.03)", border: `1px dashed ${C.line}`, color: C.muted, fontSize: 13, marginTop: 10 }}>
        Aucun produit en stock pour le moment.
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
      {data.map((d) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={d.label}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ fontWeight: 600 }}>{d.label}</span>
              <span style={{ color: C.muted }}>{d.value} kg</span>
            </div>
            <div style={{ height: 10, background: "rgba(0,0,0,.06)", borderRadius: 999, overflow: "hidden" }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${d.color}, ${d.color}cc)`,
                  borderRadius: 999,
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,.4), 0 4px 10px -4px ${d.color}88`,
                  transition: "width 1s cubic-bezier(.2,.8,.2,1)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ====== Styles helpers ============================================
const formInput = {
  minHeight: 42,
  borderRadius: 12,
  border: `1px solid ${C.line}`,
  background: C.white,
  color: C.ink,
  padding: "0 12px",
  fontSize: 13,
  fontWeight: 600,
};

const iconBtn = () => ({
  position: "relative",
  width: 38,
  height: 38,
  borderRadius: 12,
  border: `1px solid ${C.line}`,
  background: C.white,
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
  color: C.ink,
  boxShadow: "0 8px 18px -10px rgba(0,0,0,.18)",
  transition: "transform 200ms",
});

const dotBadge = {
  position: "absolute",
  top: 8,
  right: 8,
  width: 8,
  height: 8,
  borderRadius: "50%",
  background: C.red,
  boxShadow: `0 0 0 2px ${C.white}, 0 0 8px ${C.red}`,
};

const pill = (bg, fg, border) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "5px 10px",
  borderRadius: 999,
  background: bg,
  color: fg,
  border: border ? `1px solid ${border}` : "none",
  fontSize: 12,
  fontWeight: 600,
});

const heroHalo = ({ top, left, right, color, size = 260 }) => ({
  position: "absolute",
  top,
  left,
  right,
  width: size,
  height: size,
  borderRadius: "50%",
  background: color,
  filter: "blur(40px)",
  pointerEvents: "none",
});

const animIn = (mounted, delay = 0) => ({
  opacity: mounted ? 1 : 0,
  transform: mounted ? "translateY(0) scale(1)" : "translateY(20px) scale(.98)",
  transition: `opacity 700ms ${delay}ms cubic-bezier(.2,.8,.2,1), transform 700ms ${delay}ms cubic-bezier(.2,.8,.2,1)`,
});


