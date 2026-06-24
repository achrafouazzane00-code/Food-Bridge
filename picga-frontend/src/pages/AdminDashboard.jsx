import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    LayoutDashboard, Gift, ShieldCheck, Building2, Truck, Users,
    Settings, User, Sparkles, ChevronLeft, ChevronRight, LogOut,
    Mail, Bell, Search, TrendingUp, TrendingDown, Trophy, Crown,
    Medal, Check, X, Clock, Package, ArrowUpRight, Download
} from "lucide-react";
import {
    LineChart, Line, AreaChart, Area,
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
    RadialBarChart, RadialBar, PolarAngleAxis
} from "recharts";
import videoNoor from "../assets/videoNoor.mp4";
import AppFooter from "../components/AppFooter";
import { clearAuthToken, getAuthToken } from "../api/authToken";

/* =========================================================
   FOOD BRIDGE — Admin Dashboard
   Palette : Rouge / Beige / Blanc / Noir
   Style   : Apple-like, 3D, glassmorphism, transitions douces
   ========================================================= */

const COLORS = {
    red: "#bc372e",
    redSoft: "#D85B52",
    redDeep: "#a82519",
    beige: "#F5EFE6",
    beigeDeep: "#E8DCC8",
    sand: "#D6C2A1",
    white: "#FFFFFF",
    black: "#0E0E10",
    ink: "#1C1C22",
    muted: "#7A7A85",
    line: "rgba(14,14,16,0.08)",
    glass: "rgba(255,255,255,0.65)",
};

const NAV = [
    { key: "dashboard",    label: "Dashboard",            icon: LayoutDashboard },
    { key: "profile",      label: "Profil",               icon: User },
    { key: "dons",         label: "Gestion des dons",     icon: Gift },
    { key: "admins",       label: "Gestion des admins",   icon: ShieldCheck },
    { key: "associations", label: "Associations",         icon: Building2 },
    { key: "livreurs",     label: "Livreurs",             icon: Truck },
    { key: "beneficiaires",label: "Bénéficiaires",        icon: Users },
    { key: "parametres",   label: "Paramètres généraux",  icon: Settings },
    { key: "ia",           label: "Assistance IA",        icon: Sparkles },
];

/* ---------- Données démo pour graphiques / leaderboards ---------- */
const seriesMonthly = [
    { m: "Jan", dons: 120, livraisons: 95,  benef: 60 },
    { m: "Fév", dons: 180, livraisons: 150, benef: 92 },
    { m: "Mar", dons: 220, livraisons: 190, benef: 130 },
    { m: "Avr", dons: 260, livraisons: 230, benef: 165 },
    { m: "Mai", dons: 310, livraisons: 280, benef: 210 },
    { m: "Juin",dons: 380, livraisons: 340, benef: 260 },
    { m: "Juil",dons: 420, livraisons: 395, benef: 305 },
];
const spark = (seed) =>
    Array.from({ length: 10 }, (_, i) => ({ x: i, y: Math.round(20 + Math.sin(i + seed) * 8 + i * 1.6) }));

const topDonateurs = [
    { name: "Carrefour Market",  value: 1284, trend: "+12%" },
    { name: "Boulangerie Amine", value: 982,  trend: "+9%"  },
    { name: "Hôtel Andalous",    value: 871,  trend: "+7%"  },
    { name: "Restaurant Dar",    value: 760,  trend: "+5%"  },
    { name: "Famille Bouzid",    value: 612,  trend: "+4%"  },
    { name: "Café Numidie",      value: 540,  trend: "+3%"  },
    { name: "Pâtisserie Lina",   value: 488,  trend: "+2%"  },
];
const topLivreurs = [
    { name: "Yacine B.",  value: 312, trend: "+18%" },
    { name: "Salim K.",   value: 287, trend: "+14%" },
    { name: "Rania M.",   value: 254, trend: "+11%" },
    { name: "Hicham R.",  value: 233, trend: "+9%"  },
    { name: "Imane T.",   value: 210, trend: "+7%"  },
    { name: "Walid F.",   value: 188, trend: "+5%"  },
    { name: "Sami D.",    value: 166, trend: "+3%"  },
];
const topAssos = [
    { name: "SOS Faim",          value: 942, trend: "+15%" },
    { name: "Croissant Rouge",   value: 880, trend: "+12%" },
    { name: "El Baraka",         value: 770, trend: "+10%" },
    { name: "Main dans la Main", value: 690, trend: "+8%"  },
    { name: "Espoir & Vie",      value: 612, trend: "+6%"  },
    { name: "Bayti",             value: 540, trend: "+4%"  },
    { name: "Solidarité+",       value: 470, trend: "+3%"  },
];

void topDonateurs;
void topLivreurs;
void topAssos;

const noorWork = [
    { title: "Analyse des dons", text: "Noor lit les informations du don: type, quantite, date de peremption, etat et photo disponible.", icon: Search },
    { title: "Aide a la decision", text: "Elle propose une validation ou un refus avec un motif court pour accelerer le travail admin.", icon: ShieldCheck },
    { title: "Controle sanitaire", text: "Elle signale les incoherences: quantite suspecte, peremption trop proche ou photo manquante.", icon: Clock },
];

const noorFuture = [
    "Detection automatique des doublons et dons suspects",
    "Priorisation des dons urgents selon la date de peremption",
    "Resume intelligent des activites de la journee",
    "Suggestions de livreurs ou associations selon la localisation",
];

const noorVideos = [
    { title: "Presentation de Noor", caption: "Ajoutez ici la premiere video de demonstration.", src: "" },
    { title: "Validation assistee", caption: "Ajoutez ici la video du workflow de validation.", src: "" },
    { title: "Fonctionnalites futures", caption: "Ajoutez ici la video roadmap de l'assistance IA.", src: "" },
];

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [active, setActive] = useState("dashboard");
    const [collapsed, setCollapsed] = useState(false);
    const [enAttente, setEnAttente] = useState([]);
    const [dons, setDons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState("");
    const [statsData, setStatsData] = useState(null);
    const [topDonateursData, setTopDonateursData] = useState([]);
    const [voirTousLesDonateurs, setVoirTousLesDonateurs] = useState(false);
    const [adminProfil, setAdminProfil] = useState(null);
    const [formProfil, setFormProfil] = useState({});
    const [msgProfil, setMsgProfil] = useState("");
    const [ancienMotDePasse, setAncienMotDePasse] = useState("");
    const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
    const [topLivreurs, setTopLivreurs] = useState([]);
    const [topAssociations, setTopAssociations] = useState([]);
    const [activiteGlobale, setActiviteGlobale] = useState([]);
    const [associations, setAssociations] = useState([]);
    const [livreurs, setLivreurs] = useState([]);
    const [beneficiaires, setBeneficiaires] = useState([]);
    const [noorActif, setNoorActif] = useState(false);
    const [noorLoading, setNoorLoading] = useState(false);
    const [noorDecisions, setNoorDecisions] = useState([]);
    const [aiVideoIndex, setAiVideoIndex] = useState(0);

    const token = getAuthToken();
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    const scorePlateforme = statsData
            ? Math.round((statsData.donsValides / Math.max(statsData.totalDons, 1)) * 100)
            : 0;

    useEffect(() => {
        if (!token) {
            navigate("/");
            return;
        }

        const dataOr = (result, fallback) =>
            result.status === "fulfilled" ? result.value.data : fallback;

        Promise.allSettled([
            axios.get("http://localhost:8085/api/admin/utilisateurs/en-attente", { headers }),
            axios.get("http://localhost:8085/api/don", { headers }),
            axios.get("http://localhost:8085/api/admin/stats", { headers }),
            axios.get("http://localhost:8085/api/utilisateur/classement?limit=10", { headers }),
            axios.get("http://localhost:8085/api/utilisateur/me", { headers }),
            axios.get("http://localhost:8085/api/admin/top-livreurs", { headers }),
            axios.get("http://localhost:8085/api/admin/top-associations", { headers }),
            axios.get("http://localhost:8085/api/admin/activite-globale", { headers }),
            axios.get("http://localhost:8085/api/admin/associations", { headers }),
            axios.get("http://localhost:8085/api/admin/livreurs", { headers }),
            axios.get("http://localhost:8085/api/admin/beneficiaires", { headers }),
        ])
        .then(([a, d, s, top, me, liv, asso, activite, associationsRes, livreursRes, beneficiairesRes]) => {
            if (me.status === "rejected" && (me.reason?.response?.status === 401 || me.reason?.response?.status === 403)) {
                clearAuthToken();
                navigate("/");
                return;
            }

            const enAttenteData = dataOr(a, []);
            const donsData = dataOr(d, []);
            const stats = dataOr(s, null);
            const topData = dataOr(top, []);
            const meData = dataOr(me, null);
            const topLivreursData = dataOr(liv, []);
            const topAssociationsData = dataOr(asso, []);
            const activiteData = dataOr(activite, []);
            const associationsData = dataOr(associationsRes, []);
            const livreursData = dataOr(livreursRes, []);
            const beneficiairesData = dataOr(beneficiairesRes, []);

            setEnAttente(Array.isArray(enAttenteData) ? enAttenteData : []);
            setDons(Array.isArray(donsData) ? donsData : []);
            setStatsData(stats);
            setTopDonateursData(Array.isArray(topData) ? topData : []);
            setAdminProfil(meData);
            setTopLivreurs(Array.isArray(topLivreursData) ? topLivreursData : []);
            setTopAssociations(Array.isArray(topAssociationsData) ? topAssociationsData : []);
            setActiviteGlobale(Array.isArray(activiteData) ? activiteData : []);
            setAssociations(Array.isArray(associationsData) ? associationsData : []);
            setLivreurs(Array.isArray(livreursData) ? livreursData : []);
            setBeneficiaires(Array.isArray(beneficiairesData) ? beneficiairesData : []);
        })
        .finally(() => setLoading(false));
    }, [headers, navigate, token]);
    useEffect(() => {
        const interval = setInterval(() => {
            axios.get("http://localhost:8085/api/admin/activite-globale", { headers })
                .then(res => setActiviteGlobale(Array.isArray(res.data) ? res.data : []));
        }, 30000); // 30 secondes

        return () => clearInterval(interval); // nettoyage au démontage
    }, [headers]);
    const handleValider = (id) => {
        axios.put(`http://localhost:8085/api/admin/utilisateurs/${id}/valider`, {}, { headers })
            .then(() => {
                setEnAttente(p => p.filter(u => u.idUtilisateur !== id));
                setLivreurs(p => p.map(u => u.idUtilisateur === id ? { ...u, statut: "Actif" } : u));
                setAssociations(p => p.map(u => u.idUtilisateur === id ? { ...u, statut: "Actif" } : u));
                flash("✅ Utilisateur validé");
            }).catch(() => flash("❌ Erreur lors de la validation"));
    };
    const handleRefuser = (id) => {
        axios.put(`http://localhost:8085/api/admin/utilisateurs/${id}/refuser`, {}, { headers })
            .then(() => {
                setEnAttente(p => p.filter(u => u.idUtilisateur !== id));
                setLivreurs(p => p.map(u => u.idUtilisateur === id ? { ...u, statut: "Refuse" } : u));
                setAssociations(p => p.map(u => u.idUtilisateur === id ? { ...u, statut: "Refuse" } : u));
                flash("✅ Utilisateur refusé");
            }).catch(() => flash("❌ Erreur lors du refus"));
    };
    const handleValiderDon = async (idDon) => {
        try {
            const res = await axios.put(
                `http://localhost:8085/api/don/${idDon}/valider/${adminProfil.idUtilisateur}`,
                {},
                { headers }
            );
            setDons(prev => prev.map(d => d.idDon === idDon ? {
                ...d,
                ...res.data,
                statut: "Validé",
                motifRefus: null,
            } : d));
            setStatsData(prev => prev ? {
                ...prev,
                donsEnAttente: Math.max((prev.donsEnAttente || 0) - 1, 0),
                donsValides: (prev.donsValides || 0) + 1,
            } : prev);
            flash(`Don #${idDon} Validé`);
        } catch (err) {
            flash(err.response?.data || "Erreur lors de la validation du don");
        }
    };
    const handleRefuserDon = async (idDon) => {
        const motif = window.prompt("Motif du refus du don :") || "Don refuse par l'administrateur";
        try {
            const res = await axios.put(
                `http://localhost:8085/api/don/${idDon}/refuser/${adminProfil.idUtilisateur}`,
                { motifRefusDon: motif },
                { headers }
            );
            setDons(prev => prev.map(d => d.idDon === idDon ? { ...d, ...res.data } : d));
            flash(`Don #${idDon} refuse`);
        } catch (err) {
            flash(err.response?.data || "Erreur lors du refus du don");
        }
    };
    const handleLogout = () => { clearAuthToken(); navigate("/"); };
    const flash = (t) => { setMsg(t); setTimeout(() => setMsg(""), 2800); };
    const openProfile = () => setActive("profile");
    const updateAdminProfil = () => {
        const body = { ...formProfil };
        if (nouveauMotDePasse) {
            body.ancienMotDePasse = ancienMotDePasse;
            body.nouveauMotDePasse = nouveauMotDePasse;
        }

        axios.put("http://localhost:8085/api/utilisateur/me", body, { headers })
            .then(() => {
                setAdminProfil(prev => ({ ...prev, ...formProfil }));
                setAncienMotDePasse("");
                setNouveauMotDePasse("");
                setMsgProfil("Profil mis a jour avec succes");
                setTimeout(() => setMsgProfil(""), 3000);
            })
            .catch(err => setMsgProfil(err.response?.data || "Erreur lors de la mise a jour"));
    };
    const uploadAdminPhoto = (file) => {
        if (!file || !file.type.startsWith("image/")) return;
        const formData = new FormData();
        formData.append("photo", file);
        axios.post("http://localhost:8085/api/utilisateur/upload-photo", formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" }
        })
            .then(res => setAdminProfil(prev => ({ ...prev, photoProfile: res.data.photoProfile })))
            .catch(() => setMsgProfil("Erreur lors de l'upload de la photo"));
    };

    const stats = useMemo(() => statsData ? [
        { key: "dons",   label: "Total des dons",       value: statsData.totalDons,          delta: 0, icon: Gift,      color: COLORS.red,     progress: 78 },
        { key: "attente",label: "Dons en attente",       value: statsData.donsEnAttente,      delta: 0, icon: Clock,     color: COLORS.black,   progress: 50 },
        { key: "asso",   label: "Associations",          value: statsData.totalAssociations,  delta: 0, icon: Building2, color: COLORS.redDeep, progress: 52 },
        { key: "livr",   label: "Livreurs",              value: statsData.totalLivreurs,      delta: 0, icon: Truck,     color: COLORS.sand,    progress: 64 },
    ] : [], [statsData]);
    const donsEnAttente = useMemo(
        () => dons.filter(d => d.statut === "En_attente_de_validation"),
        [dons]
    );

    const activerNoor = async () => {
        const donsEnAttente = dons.filter(d => d.statut === "En_attente_de_validation");

        if (donsEnAttente.length === 0) {
            flash("Aucun don en attente à analyser");
            return;
        }

        setNoorLoading(true);
        setNoorActif(true);
        setNoorDecisions([]);

        const prompt = `Tu es Noor, un assistant IA spécialisé dans la validation de dons alimentaires pour une plateforme caritative.

    Analyse ces dons alimentaires et décide pour chacun s'il faut le VALIDER ou le REFUSER.

    Critères d'analyse :
    - Date de péremption doit être dans le futur (au moins 3 jours à partir d'aujourd'hui ${new Date().toISOString().split("T")[0]})
    - Quantité doit être cohérente avec l'unité (ex: 1000 Kg de fruits = suspect)
    - État de l'aliment doit être logique
    - Type d'aliment doit être cohérent avec la description
    - Une photo est obligatoire

    Dons à analyser :
    ${donsEnAttente.map(d => `
    ID: ${d.idDon}
    Type: ${d.typeAliment}
    Quantité: ${d.quantite} ${d.unite}
    Date péremption: ${d.datePeremption}
    État: ${d.etatAliment || "non précisé"}
    Description: ${d.description || "aucune"}
    Photo: ${d.urlPhoto1 ? "présente" : "absente"}
    `).join("\n---\n")}

    Réponds UNIQUEMENT en JSON valide, sans texte avant ou après, sans backticks :
    {
      "decisions": [
        {
          "idDon": 1,
          "decision": "VALIDER",
          "motif": "explication courte"
        }
      ]
    }`;

        try {
            const response = await fetch("http://localhost:11434/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: "llama3:8b",
                    prompt: prompt,
                    stream: false
                })
            });

            const data = await response.json();
            console.log("Réponse Ollama brute:", data);

            const clean = data.response.replace(/```json|```/g, "").trim();
            const parsed = JSON.parse(clean);
            setNoorDecisions(parsed.decisions);
            setActive("dons");

        } catch (err) {
            flash("❌ Erreur Noor : " + err.message);
            setNoorActif(false);
        } finally {
            setNoorLoading(false);
        }
    };

    const appliquerDecisionNoor = async (decision) => {
        const token = getAuthToken();
        const headers = { Authorization: `Bearer ${token}` };

        try {
            if (decision.decision === "VALIDER") {
                await axios.put(
                    `http://localhost:8085/api/don/${decision.idDon}/valider/${adminProfil.idUtilisateur}`,
                    {},
                    { headers }
                );
            } else {
                await axios.put(
                    `http://localhost:8085/api/don/${decision.idDon}/refuser/${adminProfil.idUtilisateur}`,
                    { motif: decision.motif },
                    { headers }
                );
            }

            // Retirer la décision appliquée de la liste
            setNoorDecisions(prev => prev.filter(d => d.idDon !== decision.idDon));

            // Mettre à jour le statut du don dans le state
            setDons(prev => prev.map(d => {
                if (d.idDon !== decision.idDon) return d;
                return {
                    ...d,
                    statut: decision.decision === "VALIDER" ? "Validé" : "Refusé",
                    motifRefus: decision.decision === "REFUSER" ? decision.motif : d.motifRefus
                };
            }));

            flash(`✅ Don #${decision.idDon} ${decision.decision === "VALIDER" ? "validé" : "refusé"}`);

        } catch (err) {
            flash("❌ Erreur : " + err.message);
        }
    };

    return (
        <div style={S.page}>
            <GlobalStyle />

            {/* ============ SIDEBAR ============ */}
            <aside style={{ ...S.sidebar, width: collapsed ? 78 : 248 }}>
                <div style={S.brandWrap}>
                    <div style={S.brand}>Food Bridge</div>
                </div>

                <nav style={S.nav}>
                    {NAV.map(({ key, label, icon: Icon }) => {
                        const on = active === key;
                        return (
                            <button
                                key={key}
                                onClick={() => setActive(key)}
                                title={collapsed ? label : ""}
                                style={{
                                    ...S.navBtn,
                                    ...(on ? S.navBtnActive : {}),
                                    justifyContent: collapsed ? "center" : "flex-start",
                                }}
                            >
                                <Icon size={20} strokeWidth={2} style={{ flexShrink: 0 }} />
                                {!collapsed && <span style={S.navLabel}>{label}</span>}
                                {on && !collapsed && <span style={S.navActiveBar} />}
                            </button>
                        );
                    })}
                </nav>

                <button onClick={() => setCollapsed(c => !c)} style={S.collapseBtn} title="Réduire">
                    {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>
            </aside>

            {/* ============ MAIN ============ */}
            <main style={{ ...S.main, marginLeft: collapsed ? 78 : 248 }}>
                {/* TOPBAR */}
                <header style={S.topbar}>
                    <div style={S.searchWrap}>
                        <Search size={16} color={COLORS.muted} />
                        <input placeholder="Rechercher un don, un livreur, une association…" style={S.search} />
                        <kbd style={S.kbd}>⌘K</kbd>
                    </div>

                    <div style={S.topRight}>
                        <IconBtn title="Boîte Gmail" onClick={() => window.open("https://mail.google.com", "_blank")}>
                            <Mail size={18} />
                        </IconBtn>
                        <IconBtn title="Notifications">
                            <Bell size={18} />
                            <span style={S.dot} />
                        </IconBtn>

                        <button style={S.profile} onClick={openProfile} title="Ouvrir le profil">
                            <div style={{ ...S.avatar, overflow: "hidden" }}>
                                {adminProfil?.photoProfile ? (
                                    <img
                                        src={
                                            adminProfil.photoProfile.startsWith("http")
                                                ? adminProfil.photoProfile
                                                : `http://localhost:8085${adminProfil.photoProfile}`
                                        }
                                        alt="Profil"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover"
                                        }}
                                    />
                                ) : (
                                    adminProfil
                                        ? `${adminProfil.prenom[0]}${adminProfil.nom[0]}`
                                        : "AD"
                                )}
                            </div>
                            <div style={{ lineHeight: 1.15, textAlign: "left" }}>
                                <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.ink }}>
                                    {adminProfil ? `${adminProfil.prenom} ${adminProfil.nom}` : "Admin"}
                                </div>
                                <div style={{ fontSize: 11, color: COLORS.muted }}>
                                    {adminProfil ? adminProfil.niveauAcces : "Administrateur"}
                                </div>
                            </div>
                        </button>

                        <button style={S.logout} onClick={handleLogout}>
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>
                </header>

                {msg && <div style={S.toast}>{msg}</div>}

                {active === "profile" ? (
                    <AdminProfilePage
                        adminProfil={adminProfil}
                        formProfil={formProfil}
                        setFormProfil={setFormProfil}
                        msgProfil={msgProfil}
                        ancienMotDePasse={ancienMotDePasse}
                        setAncienMotDePasse={setAncienMotDePasse}
                        nouveauMotDePasse={nouveauMotDePasse}
                        setNouveauMotDePasse={setNouveauMotDePasse}
                        onSave={updateAdminProfil}
                        onUploadPhoto={uploadAdminPhoto}
                    />
                ) : active === "dons" ? (
                    <DonsManagementPage
                        dons={dons}
                        donsEnAttente={donsEnAttente}
                        loading={loading}
                        onActiverNoor={activerNoor}
                        noorLoading={noorLoading}
                        noorActif={noorActif}
                        noorDecisions={noorDecisions}
                        onApplyDecision={appliquerDecisionNoor}
                        onIgnoreDecision={(idDon) => setNoorDecisions(prev => prev.filter(nd => nd.idDon !== idDon))}
                        onCloseNoor={() => { setNoorActif(false); setNoorDecisions([]); }}
                        onValiderDon={handleValiderDon}
                        onRefuserDon={handleRefuserDon}
                    />
                ) : active === "ia" ? (
                    <AIAssistancePage
                        videoIndex={aiVideoIndex}
                        setVideoIndex={setAiVideoIndex}
                    />
                ) : active === "associations" ? (
                    <DirectoryPage
                        title="Associations"
                        subtitle="Liste complete des associations inscrites sur Food Bridge."
                        data={associations}
                        entity="association"
                    />
                ) : active === "livreurs" ? (
                    <DirectoryPage
                        title="Livreurs"
                        subtitle="Suivi des livreurs, disponibilite, vehicules et activite de livraison."
                        data={livreurs}
                        entity="livreur"
                    />
                ) : active === "beneficiaires" ? (
                    <DirectoryPage
                        title="Beneficiaires"
                        subtitle="Vue admin des beneficiaires et de leur statut de validation."
                        data={beneficiaires}
                        entity="beneficiaire"
                    />
                ) : (
                <>
                {/* HERO STRIP (haut milieu) */}
                <section style={S.hero}>
                    <div>
                        <div style={S.heroEyebrow}>Vue d'ensemble · {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</div>
                        <h1 style={S.heroTitle}>Bonjour, voici l'état de la plateforme aujourd'hui</h1>
                        <p style={S.heroSub}>
                            {statsData ? (
                                <>
                                    {statsData.totalDons} dons au total,{" "}
                                    {statsData.donsEnAttente > 0
                                        ? `${statsData.donsEnAttente} don(s) en attente de validation,`
                                        : "aucun don en attente,"
                                    }{" "}
                                    {enAttente.filter(u => u.role === "ASSOCIATION").length > 0
                                        ? `${enAttente.filter(u => u.role === "ASSOCIATION").length} association(s) à valider.`
                                        : "aucune association en attente."
                                    }
                                </>
                            ) : "Chargement des données..."}
                        </p>
                        <div style={S.heroBtns}>
                            <Btn3D primary>Nouveau rapport</Btn3D>
                            <Btn3D>Exporter les données</Btn3D>
                            <Btn3D>Valider en masse</Btn3D>
                        </div>
                    </div>

                    <div style={S.heroRing} className="fb-health-ring">
                        <div style={S.heroRingHalo} />
                        <div style={S.heroRingTicks}>
                            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                                <span key={i} style={{ ...S.heroRingTick, transform: `rotate(${i * 45}deg) translateY(-108px)` }} />
                            ))}
                        </div>
                        <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart innerRadius="68%" outerRadius="94%" data={[{ name: "score", value: scorePlateforme, fill: "url(#healthScoreGradient)" }]} startAngle={90} endAngle={-270}>
                                <defs>
                                    <linearGradient id="healthScoreGradient" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#FF6B7D" />
                                        <stop offset="48%" stopColor={COLORS.red} />
                                        <stop offset="100%" stopColor={COLORS.redDeep} />
                                    </linearGradient>
                                    <filter id="healthGlow" x="-40%" y="-40%" width="180%" height="180%">
                                        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor={COLORS.red} floodOpacity="0.35" />
                                    </filter>
                                </defs>
                                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                                <RadialBar background={{ fill: "rgba(14,14,16,0.08)" }} dataKey="value" cornerRadius={18} filter="url(#healthGlow)" />
                            </RadialBarChart>
                        </ResponsiveContainer>
                        <div style={S.heroRingLabel}>
                            <div style={S.heroRingScore}>{scorePlateforme}<span style={S.heroRingPercent}>%</span></div>
                            <div style={S.heroRingText}>Sante plateforme</div>
                            <div style={S.heroRingStatus}>{scorePlateforme >= 70 ? "Stable" : scorePlateforme >= 40 ? "A surveiller" : "Critique"}</div>
                        </div>
                    </div>
                </section>

                <section style={S.noorFeature}>
                    <video
                        src={videoNoor}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        style={S.noorFeatureVideo}
                    />
                    <div style={S.noorFeatureOverlay} />

                    <div style={S.noorFeatureText}>
                        <div style={S.noorFeatureEyebrow}>Nouveaute IA</div>
                        <h2 style={S.noorFeatureTitle}>Decouvrez la nouveaute: l'assistant Noor</h2>
                        <p style={S.noorFeatureSub}>
                            Noor aide l'administrateur a analyser les dons en attente, reperer les incoherences
                            et accelerer la validation avec des recommandations claires.
                        </p>
                    </div>
                </section>

                {/* STATS */}
                <section style={S.statsAndPending}>
                    <div style={S.statsPanel}>
                        <div style={S.statGrid}>
                            {stats.map((s, i) => <StatCard key={s.key} s={s} i={i} />)}
                        </div>
                    </div>

                    <div style={S.pendingAside}>
                        <PendingDonsCard
                            donsEnAttente={donsEnAttente}
                            loading={loading}
                            onActiverNoor={activerNoor}
                            noorLoading={noorLoading}
                        />
                    </div>
                </section>

                {/* GRAPHS */}
                <section style={S.chartsGrid}>
                    <Card title="Activité globale" subtitle="Inscriptions des 7 derniers jours">
                        <div style={{ width: "100%", height: 280 }}>
                            <ResponsiveContainer>
                                <AreaChart data={activiteGlobale} margin={{ left: -10, right: 10, top: 10 }}>
                                    <defs>
                                        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%"  stopColor={COLORS.red} stopOpacity={0.55} />
                                            <stop offset="100%" stopColor={COLORS.red} stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%"  stopColor={COLORS.black} stopOpacity={0.35} />
                                            <stop offset="100%" stopColor={COLORS.black} stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%"  stopColor={COLORS.sand} stopOpacity={0.6} />
                                            <stop offset="100%" stopColor={COLORS.sand} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid stroke={COLORS.line} vertical={false} />
                                    <XAxis dataKey="m" stroke={COLORS.muted} fontSize={11} />
                                    <YAxis stroke={COLORS.muted} fontSize={11} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Legend wrapperStyle={{ fontSize: 12 }} />
                                    <Area type="monotone" dataKey="donateurs"   stroke={COLORS.red}   strokeWidth={2.5} fill="url(#g1)" name="Donateurs" />
                                    <Area type="monotone" dataKey="livreurs"    stroke={COLORS.black} strokeWidth={2}   fill="url(#g2)" name="Livreurs" />
                                    <Area type="monotone" dataKey="associations" stroke={COLORS.sand} strokeWidth={2}   fill="url(#g3)" name="Associations" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Performance hebdomadaire" subtitle="Comparatif des flux">
                        <div style={{ width: "100%", height: 280 }}>
                            <ResponsiveContainer>
                                <LineChart data={seriesMonthly} margin={{ left: -10, right: 10, top: 10 }}>
                                    <CartesianGrid stroke={COLORS.line} vertical={false} />
                                    <XAxis dataKey="m" stroke={COLORS.muted} fontSize={11} />
                                    <YAxis stroke={COLORS.muted} fontSize={11} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Legend wrapperStyle={{ fontSize: 12 }} />
                                    <Line type="monotone" dataKey="dons"       stroke={COLORS.red}   strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="livraisons" stroke={COLORS.black} strokeWidth={2.5} dot={{ r: 3 }} />
                                    <Line type="monotone" dataKey="benef"      stroke={COLORS.redDeep} strokeWidth={2.5} strokeDasharray="5 4" dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </section>

                {/* LEADERBOARDS */}
                <section style={S.leadGrid}>
                    <Leaderboard
                        title="Top Donateurs"
                        items={topDonateursData
                            .slice(0, voirTousLesDonateurs ? topDonateursData.length : 7)
                            .map(d => ({
                                id: d.idUtilisateur,
                                name: `${d.prenom} ${d.nom}`,
                                value: d.scoreReputation,
                                trend: d.niveau
                            }))}
                        accent={COLORS.red}
                        onVoirTout={() => setVoirTousLesDonateurs(v => !v)}
                        voirTout={voirTousLesDonateurs}
                    />
                    <Leaderboard
                        title="Top Livreurs"
                        items={topLivreurs.map(l => ({
                            id: l.idUtilisateur,
                            name: `${l.prenom} ${l.nom}`,
                            value: l.nombreLivraisons || 0,
                            trend: `${l.tauxSucces || 0}% succès`
                        }))}
                        accent={COLORS.black}
                    />
                    <Leaderboard
                        title="Top Associations"
                        items={topAssociations.map(a => ({
                            id: a.idUtilisateur,
                            name: a.nomAssociation,
                            value: a.donsAdoptes,
                            trend: a.ville
                        }))}
                        accent={COLORS.redDeep}
                    />
                </section>

                {/* DONS EN ATTENTE */}
                <section style={{ display: "none" }}>
                    <Card
                        title="Dons en attente de validation"
                        subtitle={`${dons.filter(d => d.statut === "En_attente_de_validation").length} don(s) en attente`}
                    >
                        {loading ? (
                            <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>Chargement…</div>
                        ) : dons.filter(d => d.statut === "En_attente_de_validation").length === 0 ? (
                            <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>
                                <Check size={28} color={COLORS.red} />
                                <div style={{ marginTop: 8 }}>Aucun don en attente ✨</div>
                            </div>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <table style={S.table}>
                                    <thead>
                                        <tr>
                                            <th style={S.th}>#</th>
                                            <th style={S.th}>Type</th>
                                            <th style={S.th}>Quantité</th>
                                            <th style={S.th}>Péremption</th>
                                            <th style={S.th}>Localisation</th>
                                            <th style={S.th}>Photo</th>
                                            <th style={S.th}>État</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dons.filter(d => d.statut === "En_attente_de_validation").map((d, i) => (
                                            <tr key={d.idDon} style={S.tr}>
                                                <td style={S.td}>{String(i + 1).padStart(2, "0")}</td>
                                                <td style={S.td}>
                                                    <span style={S.tag}>{d.typeAliment}</span>
                                                </td>
                                                <td style={S.td}>{d.quantite} {d.unite}</td>
                                                <td style={S.td}>{d.datePeremption}</td>
                                                <td style={S.td}>{d.localisation}</td>
                                                <td style={S.td}>
                                                    {d.urlPhoto1 ? (
                                                        <img
                                                            src={d.urlPhoto1.startsWith("http") ? d.urlPhoto1 : `http://localhost:8085${d.urlPhoto1}`}
                                                            alt="photo"
                                                            style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 8 }}
                                                        />
                                                    ) : (
                                                        <span style={{ color: COLORS.muted, fontSize: 12 }}>Absente</span>
                                                    )}
                                                </td>
                                                <td style={S.td}>
                                                    <span style={S.pending}><Clock size={12} /> En attente</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </section>

                {/* NOOR */}
                <section style={{ display: "none" }}>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
                        <button
                            onClick={activerNoor}
                            disabled={noorLoading}
                            style={{
                                background: noorLoading ? "#9CA3AF" : `linear-gradient(135deg, ${COLORS.red}, ${COLORS.redDeep})`,
                                color: "#fff", border: "none", padding: "10px 24px",
                                borderRadius: "9999px", fontSize: "14px", fontWeight: "600",
                                cursor: noorLoading ? "not-allowed" : "pointer",
                                display: "flex", alignItems: "center", gap: "8px",
                                boxShadow: "0 4px 12px rgba(215,38,61,0.3)"
                            }}
                        >
                            {noorLoading ? "⏳ Noor analyse..." : "✨ Activer Noor"}
                        </button>
                    </div>

                    {noorActif && noorDecisions.length > 0 && (
                        <div style={{
                            background: `linear-gradient(135deg, rgba(215,38,61,0.04), rgba(158,20,36,0.02))`,
                            border: `1px solid rgba(215,38,61,0.15)`,
                            borderRadius: 20, padding: 20, marginBottom: 16
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                                <span style={{ fontSize: 28 }}>🤖</span>
                                <div>
                                    <p style={{ fontSize: 16, fontWeight: 700, color: COLORS.red, margin: 0 }}>
                                        Noor a analysé {noorDecisions.length} don(s)
                                    </p>
                                    <p style={{ fontSize: 12, color: COLORS.muted, margin: 0 }}>
                                        Confirmez ou ignorez chaque décision
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {noorDecisions.map(decision => (
                                    <div key={decision.idDon} style={{
                                        display: "flex", alignItems: "center", justifyContent: "space-between",
                                        padding: "12px 16px", background: "#fff",
                                        borderRadius: 12, border: `1px solid ${COLORS.line}`
                                    }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                            <span style={{ fontSize: 20 }}>{decision.decision === "VALIDER" ? "✅" : "❌"}</span>
                                            <div>
                                                <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 2px 0" }}>
                                                    Don #{decision.idDon} →{" "}
                                                    <span style={{ color: decision.decision === "VALIDER" ? "#10B981" : "#EF4444" }}>
                                                        {decision.decision}
                                                    </span>
                                                </p>
                                                <p style={{ fontSize: 12, color: COLORS.muted, margin: 0 }}>{decision.motif}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: "flex", gap: 8 }}>
                                            <button
                                                onClick={() => appliquerDecisionNoor(decision)}
                                                style={{
                                                    ...S.actOk,
                                                    background: decision.decision === "VALIDER"
                                                        ? "linear-gradient(180deg, #10B981, #059669)"
                                                        : `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`
                                                }}
                                            >
                                                <Check size={14} /> Confirmer
                                            </button>
                                            <button
                                                onClick={() => setNoorDecisions(prev => prev.filter(nd => nd.idDon !== decision.idDon))}
                                                style={S.actKo}
                                            >
                                                <X size={14} /> Ignorer
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => { setNoorActif(false); setNoorDecisions([]); }}
                                style={{ marginTop: 12, background: "transparent", border: "none", color: COLORS.muted, fontSize: 13, cursor: "pointer" }}
                            >
                                Fermer Noor
                            </button>
                        </div>
                    )}
                </section>

                {/* EN ATTENTE */}
                <section>
                    <Card
                        title="Utilisateurs en attente de validation"
                        subtitle={`${enAttente.length} utilisateur(s) en attente · ${dons.filter(d => d.statut === "En_attente_de_validation").length} don(s) en attente`}
                    >
                        {loading ? (
                            <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>Chargement…</div>
                        ) : enAttente.length === 0 ? (
                            <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>
                                <Check size={28} color={COLORS.red} /><div style={{ marginTop: 8 }}>Tout est à jour ✨</div>
                            </div>
                        ) : (
                            <div style={{ overflowX: "auto" }}>
                                <table style={S.table}>
                                    <thead>
                                        <tr>
                                            <th style={S.th}>#</th>
                                            <th style={S.th}>Utilisateur</th>
                                            <th style={S.th}>Email</th>
                                            <th style={S.th}>Rôle</th>
                                            <th style={S.th}>Statut</th>
                                            <th style={S.th}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enAttente.map((u, i) => (
                                            <tr key={u.idUtilisateur} style={S.tr}>
                                                <td style={S.td}>{String(i + 1).padStart(2, "0")}</td>
                                                <td style={S.td}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                        <div style={{ ...S.avatarSmall }}>
                                                            {(u.nom?.[0] || "?") + (u.prenom?.[0] || "")}
                                                        </div>
                                                        <span style={{ fontWeight: 600 }}>{u.nom} {u.prenom}</span>
                                                    </div>
                                                </td>
                                                <td style={S.td}>{u.email}</td>
                                                <td style={S.td}><span style={S.tag}>{u.role || "—"}</span></td>
                                                <td style={S.td}><span style={S.pending}><Clock size={12} /> En attente</span></td>
                                                <td style={S.td}>
                                                    <div style={{ display: "flex", gap: 8 }}>
                                                        <button style={S.actOk} onClick={() => handleValider(u.idUtilisateur)}><Check size={14} /> Valider</button>
                                                        <button style={S.actKo} onClick={() => handleRefuser(u.idUtilisateur)}><X size={14} /> Refuser</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </section>

                </>
                )}

                <AppFooter style={{ margin: "28px -28px -60px", width: "calc(100% + 56px)" }} />
                <footer style={{ ...S.footer, display: "none" }} aria-hidden="true">
                    <span style={{ fontFamily: "'Mrs Saint Delafield', cursive", color: "#bc372e", fontSize: 40 }}>Food Bridge</span>
                    <span>· © {new Date().getFullYear()} · Tableau de bord administrateur</span>
                </footer>
            </main>
        </div>
    );
}

/* ============== SUB COMPONENTS ============== */

function AdminProfilePage({
    adminProfil,
    formProfil,
    setFormProfil,
    msgProfil,
    ancienMotDePasse,
    setAncienMotDePasse,
    nouveauMotDePasse,
    setNouveauMotDePasse,
    onSave,
    onUploadPhoto,
}) {
    if (!adminProfil) {
        return <div style={S.emptyState}>Chargement du profil...</div>;
    }

    const initials = `${adminProfil.prenom?.[0] || "A"}${adminProfil.nom?.[0] || "D"}`.toUpperCase();
    const photoSrc = adminProfil.photoProfile
        ? adminProfil.photoProfile.startsWith("http")
            ? adminProfil.photoProfile
            : `http://localhost:8085${adminProfil.photoProfile}`
        : null;
    const initForm = () => {
        if (Object.keys(formProfil).length > 0) return;
        setFormProfil({
            nom: adminProfil.nom || "",
            prenom: adminProfil.prenom || "",
            telephone: adminProfil.telephone || "",
            ville: adminProfil.ville || "",
            adresse: adminProfil.adresse || "",
            codePostal: adminProfil.codePostal || "",
        });
    };
    const fields = [
        { label: "Prenom", key: "prenom" },
        { label: "Nom", key: "nom" },
        { label: "Telephone", key: "telephone" },
        { label: "Ville", key: "ville" },
        { label: "Adresse", key: "adresse", fullWidth: true },
        { label: "Code postal", key: "codePostal", fullWidth: true },
    ];
    const infos = [
        { label: "Prenom", value: adminProfil.prenom },
        { label: "Nom", value: adminProfil.nom },
        { label: "Email", value: adminProfil.email, fullWidth: true },
        { label: "Telephone", value: adminProfil.telephone },
        { label: "Role", value: adminProfil.role || "ADMIN" },
        { label: "Niveau acces", value: adminProfil.niveauAcces || "Administrateur", fullWidth: true },
        {
            label: "Membre depuis",
            value: adminProfil.dateInscription
                ? new Date(adminProfil.dateInscription).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
                : "",
            fullWidth: true,
        },
    ];

    return (
        <section style={S.adminProfilePage} className="fb-ai-page">
            <div style={S.adminProfileBadge}>
                <div style={S.adminBadgeSlot} />
                <div style={S.adminProfileKicker}>Profil administrateur</div>
                <div style={S.adminProfileAvatar}>
                    {photoSrc ? (
                        <img src={photoSrc} alt="Profil" style={S.adminProfileAvatarImg} />
                    ) : initials}
                </div>
                <h1 style={S.adminProfileName}>{adminProfil.prenom} {adminProfil.nom}</h1>
                <p style={S.adminProfileEmail}>{adminProfil.email}</p>
                <span style={S.adminProfilePill}>{adminProfil.niveauAcces || "Administrateur"}</span>

                <label
                    style={S.adminUpload}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                        e.preventDefault();
                        onUploadPhoto(e.dataTransfer.files[0]);
                    }}
                >
                    <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => onUploadPhoto(e.target.files[0])}
                    />
                    Glissez ou choisissez une photo
                </label>

                <div style={S.adminInfoGrid}>
                    {infos.map(({ label, value, fullWidth }) => (
                        <div key={label} style={{ ...S.adminInfoCell, gridColumn: fullWidth ? "span 2" : "span 1" }}>
                            <div style={S.adminInfoLabel}>{label}</div>
                            <div style={S.adminInfoValue}>{value || "-"}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={S.adminProfileForm}>
                <div>
                    <div style={S.heroEyebrow}>Compte admin</div>
                    <h2 style={S.adminFormTitle}>Modifier les informations</h2>
                    <p style={S.adminFormSub}>Mettez a jour les donnees personnelles et le mot de passe si necessaire.</p>
                </div>

                <div style={S.adminFormGrid}>
                    {fields.map(({ label, key, fullWidth }) => (
                        <label key={key} style={{ ...S.adminField, gridColumn: fullWidth ? "span 2" : "span 1" }}>
                            <span style={S.adminFieldLabel}>{label}</span>
                            <input
                                value={formProfil[key] ?? adminProfil[key] ?? ""}
                                onFocus={initForm}
                                onChange={(e) => setFormProfil(prev => ({ ...prev, [key]: e.target.value }))}
                                style={S.adminInput}
                            />
                        </label>
                    ))}
                </div>

                <div style={S.adminSecurityBox}>
                    <div style={S.adminSecurityTitle}>Securite <span style={S.adminOptional}>(optionnel)</span></div>
                    <div style={S.adminFormGrid}>
                        <label style={S.adminField}>
                            <span style={S.adminFieldLabel}>Ancien mot de passe</span>
                            <input
                                type="password"
                                value={ancienMotDePasse}
                                onChange={(e) => setAncienMotDePasse(e.target.value)}
                                style={S.adminInput}
                            />
                        </label>
                        <label style={S.adminField}>
                            <span style={S.adminFieldLabel}>Nouveau mot de passe</span>
                            <input
                                type="password"
                                value={nouveauMotDePasse}
                                onChange={(e) => setNouveauMotDePasse(e.target.value)}
                                style={S.adminInput}
                            />
                        </label>
                    </div>
                </div>

                {msgProfil && (
                    <div style={{
                        ...S.adminProfileMsg,
                        ...(msgProfil.toLowerCase().includes("erreur") ? S.adminProfileMsgError : S.adminProfileMsgOk)
                    }}>
                        {msgProfil}
                    </div>
                )}

                <button style={{ ...S.btn3d, ...S.btn3dPrimary, width: "100%" }} className="fb-btn3d" onClick={onSave}>
                    Enregistrer les modifications
                </button>
            </div>
        </section>
    );
}

function DirectoryPage({ title, subtitle, data, entity }) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("TOUS");
    const [city, setCity] = useState("TOUS");
    const [specific, setSpecific] = useState("TOUS");

    const specificKey = entity === "livreur"
        ? "statutLivreur"
        : entity === "beneficiaire"
            ? "statutValidation"
            : "statutValidation";

    const cities = useMemo(() => ["TOUS", ...Array.from(new Set((data || []).map(item => item.ville).filter(Boolean)))], [data]);
    const statuses = useMemo(() => ["TOUS", ...Array.from(new Set((data || []).map(item => item.statut).filter(Boolean)))], [data]);
    const specifics = useMemo(() => ["TOUS", ...Array.from(new Set((data || []).map(item => item[specificKey]).filter(Boolean)))], [data, specificKey]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return (data || []).filter(item => {
            const haystack = [
                item.idUtilisateur,
                item.nom,
                item.prenom,
                item.nomAssociation,
                item.email,
                item.telephone,
                item.ville,
                item.siret,
                item.numPermis,
                item.vehicule,
                item.typeBeneficiaire,
                item.situationSociale,
            ].join(" ").toLowerCase();
            return (!q || haystack.includes(q))
                && (status === "TOUS" || item.statut === status)
                && (city === "TOUS" || item.ville === city)
                && (specific === "TOUS" || item[specificKey] === specific);
        });
    }, [data, search, status, city, specific, specificKey]);

    const columns = getDirectoryColumns(entity);

    return (
        <div style={S.directoryPage} className="fb-ai-page">
            <section style={S.directoryHero} className="fb-card">
                <div>
                    <div style={S.heroEyebrow}>Gestion plateforme</div>
                    <h1 style={S.directoryTitle}>{title}</h1>
                    <p style={S.directorySub}>{subtitle}</p>
                </div>
                <div style={S.directoryCount}>
                    <span style={S.directoryCountValue}>{filtered.length}</span>
                    <span style={S.directoryCountLabel}>sur {(data || []).length}</span>
                </div>
            </section>

            <Card title="Filtres" subtitle="Recherche rapide et affinage par statut, ville et validation">
                <div style={S.filterCard}>
                    <div style={{ ...S.filterField, minWidth: 240 }}>
                        <label style={S.filterLabel}>Recherche</label>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Nom, email, telephone..."
                            style={S.filterInput}
                        />
                    </div>
                    <div style={S.filterField}>
                        <label style={S.filterLabel}>Statut compte</label>
                        <select value={status} onChange={(e) => setStatus(e.target.value)} style={S.filterInput}>
                            {statuses.map(value => <option key={value} value={value}>{formatDirectoryValue(value)}</option>)}
                        </select>
                    </div>
                    <div style={S.filterField}>
                        <label style={S.filterLabel}>Ville</label>
                        <select value={city} onChange={(e) => setCity(e.target.value)} style={S.filterInput}>
                            {cities.map(value => <option key={value} value={value}>{formatDirectoryValue(value)}</option>)}
                        </select>
                    </div>
                    <div style={S.filterField}>
                        <label style={S.filterLabel}>{entity === "livreur" ? "Statut livreur" : "Validation"}</label>
                        <select value={specific} onChange={(e) => setSpecific(e.target.value)} style={S.filterInput}>
                            {specifics.map(value => <option key={value} value={value}>{formatDirectoryValue(value)}</option>)}
                        </select>
                    </div>
                    <button
                        type="button"
                        style={S.filterReset}
                        onClick={() => { setSearch(""); setStatus("TOUS"); setCity("TOUS"); setSpecific("TOUS"); }}
                    >
                        Reinitialiser
                    </button>
                </div>
            </Card>

            <Card title={`Liste des ${title.toLowerCase()}`} subtitle={`${filtered.length} resultat(s) affiche(s)`}>
                <DirectoryTable rows={filtered} columns={columns} />
            </Card>
        </div>
    );
}

function getDirectoryColumns(entity) {
    const base = [
        { key: "idUtilisateur", label: "#" },
        { key: "nomComplet", label: "Nom" },
        { key: "email", label: "Email" },
        { key: "telephone", label: "Telephone" },
        { key: "ville", label: "Ville" },
        { key: "statut", label: "Statut" },
    ];
    if (entity === "association") {
        return [
            { key: "idUtilisateur", label: "#" },
            { key: "nomAssociation", label: "Association" },
            { key: "email", label: "Email" },
            { key: "ville", label: "Ville" },
            { key: "siret", label: "SIRET" },
            { key: "statutValidation", label: "Validation" },
            { key: "donsAdoptes", label: "Dons adoptes" },
        ];
    }
    if (entity === "livreur") {
        return [
            ...base,
            { key: "vehicule", label: "Vehicule" },
            { key: "capaciteCharge", label: "Charge" },
            { key: "statutLivreur", label: "Disponibilite" },
            { key: "nombreLivraisonEffectues", label: "Livraisons" },
        ];
    }
    return [
        ...base,
        { key: "typeBeneficiaire", label: "Type" },
        { key: "nombrePersonnes", label: "Personnes" },
        { key: "situationSociale", label: "Situation" },
        { key: "statutValidation", label: "Validation" },
    ];
}

function DirectoryTable({ rows, columns }) {
    if (!rows || rows.length === 0) {
        return <div style={S.emptyState}>Aucun resultat ne correspond aux filtres.</div>;
    }

    return (
        <div style={{ overflowX: "auto" }}>
            <table style={{ ...S.table, minWidth: 920 }}>
                <thead>
                    <tr>
                        {columns.map(col => <th key={col.key} style={S.th}>{col.label}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => (
                        <tr key={row.idUtilisateur} style={S.tr} className="fb-row">
                            {columns.map(col => (
                                <td key={col.key} style={S.td}>
                                    {renderDirectoryCell(row, col.key)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function renderDirectoryCell(row, key) {
    if (key === "nomComplet") {
        return <strong>{[row.prenom, row.nom].filter(Boolean).join(" ") || "-"}</strong>;
    }
    if (key === "statut" || key === "statutValidation" || key === "statutLivreur") {
        return <span style={directoryPill(row[key])}>{formatDirectoryValue(row[key])}</span>;
    }
    const value = row[key];
    if (value === null || value === undefined || value === "") return "-";
    return formatDirectoryValue(value);
}

function formatDirectoryValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    if (value === "TOUS") return "Tous";
    return String(value).replaceAll("_", " ");
}

function directoryPill(value) {
    const normalized = String(value || "").toLowerCase();
    const positive = normalized.includes("actif") || normalized.includes("valid") || normalized.includes("disponible");
    const waiting = normalized.includes("attente") || normalized.includes("mission");
    const refused = normalized.includes("refus");
    return {
        ...S.pending,
        background: positive ? "rgba(16,185,129,.1)" : waiting ? "rgba(245,158,11,.12)" : refused ? "rgba(239,68,68,.1)" : "rgba(0,0,0,.06)",
        color: positive ? "#059669" : waiting ? "#B45309" : refused ? "#DC2626" : COLORS.muted,
    };
}

function DonsManagementPage({
    dons,
    donsEnAttente,
    loading,
    onActiverNoor,
    noorLoading,
    noorActif,
    noorDecisions,
    onApplyDecision,
    onIgnoreDecision,
    onCloseNoor,
    onValiderDon,
    onRefuserDon,
}) {
    const [statutFiltre, setStatutFiltre] = useState("TOUS");
    const [dateDebut, setDateDebut] = useState("");
    const [dateFin, setDateFin] = useState("");
    const [recherche, setRecherche] = useState("");
    const [selectedDon, setSelectedDon] = useState(null);
    const statuts = useMemo(
        () => ["TOUS", ...Array.from(new Set((dons || []).map(d => d.statut).filter(Boolean)))],
        [dons]
    );
    const donsFiltres = useMemo(() => {
        const search = recherche.trim().toLowerCase();
        return (dons || []).filter(d => {
            const date = d.datePublication || d.datePeremption || "";
            const matchesStatut = statutFiltre === "TOUS" || d.statut === statutFiltre;
            const matchesDateDebut = !dateDebut || date >= dateDebut;
            const matchesDateFin = !dateFin || date <= dateFin;
            const searchable = [
                d.idDon,
                d.nomDonateur,
                d.prenomDonateur,
                d.typeAliment,
                d.localisation,
                d.statut
            ].join(" ").toLowerCase();
            return matchesStatut && matchesDateDebut && matchesDateFin && (!search || searchable.includes(search));
        });
    }, [dons, statutFiltre, dateDebut, dateFin, recherche]);

    return (
        <div style={S.donsPage} className="fb-ai-page">
            <section style={S.donsHeader}>
                <div>
                    <div style={S.heroEyebrow}>Gestion des dons</div>
                    <h1 style={S.donsTitle}>Validation des dons alimentaires</h1>
                    <p style={S.donsSub}>
                        Analysez les dons en attente et appliquez les recommandations Noor depuis cette page.
                    </p>
                </div>
                <div style={S.donsHeaderStat}>
                    <span style={S.donsHeaderValue}>{donsEnAttente.length}</span>
                    <span style={S.donsHeaderLabel}>en attente</span>
                </div>
            </section>

            <NoorResultsPanel
                noorActif={noorActif}
                noorDecisions={noorDecisions}
                onApplyDecision={onApplyDecision}
                onIgnoreDecision={onIgnoreDecision}
                onCloseNoor={onCloseNoor}
            />

            {selectedDon && (
                <DonDetailsCard
                    don={selectedDon}
                    onClose={() => setSelectedDon(null)}
                />
            )}

            <section style={S.donsWorkspace}>
                <div style={S.donsLeftPane}>
                    <PendingDonsCard
                        donsEnAttente={donsEnAttente}
                        loading={loading}
                        onActiverNoor={onActiverNoor}
                        noorLoading={noorLoading}
                        onValiderDon={onValiderDon}
                        onRefuserDon={onRefuserDon}
                        onSelectDon={setSelectedDon}
                    />
                </div>

                <div style={S.donsRightPane}>
                    <Card title="Filtres des dons" subtitle="Filtrer par statut, date et recherche rapide">
                        <div style={S.filterCard}>
                            <div style={S.filterField}>
                                <label style={S.filterLabel}>Statut</label>
                                <select value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)} style={S.filterInput}>
                                    {statuts.map(statut => (
                                        <option key={statut} value={statut}>{formatDonStatus(statut)}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={S.filterField}>
                                <label style={S.filterLabel}>Date debut</label>
                                <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} style={S.filterInput} />
                            </div>
                            <div style={S.filterField}>
                                <label style={S.filterLabel}>Date fin</label>
                                <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} style={S.filterInput} />
                            </div>
                            <div style={{ ...S.filterField, minWidth: 240 }}>
                                <label style={S.filterLabel}>Recherche</label>
                                <input
                                    value={recherche}
                                    onChange={(e) => setRecherche(e.target.value)}
                                    placeholder="Type, donateur, ville..."
                                    style={S.filterInput}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => { setStatutFiltre("TOUS"); setDateDebut(""); setDateFin(""); setRecherche(""); }}
                                style={S.filterReset}
                            >
                                Reinitialiser
                            </button>
                        </div>
                    </Card>

                    <Card
                        title="Tous les dons"
                        subtitle={`${donsFiltres.length} don(s) affiche(s) sur ${(dons || []).length}`}
                    >
                        <DonsTable
                            dons={donsFiltres}
                            emptyText="Aucun don ne correspond aux filtres"
                            showActions
                            onValiderDon={onValiderDon}
                            onRefuserDon={onRefuserDon}
                            onSelectDon={setSelectedDon}
                        />
                    </Card>
                </div>
            </section>
        </div>
    );
}

function NoorResultsPanel({ noorActif, noorDecisions, onApplyDecision, onIgnoreDecision, onCloseNoor }) {
    if (!noorActif || noorDecisions.length === 0) return null;

    return (
        <section style={S.noorResults}>
            <div style={S.noorResultsHead}>
                <div style={S.noorResultsIcon}><Sparkles size={22} /></div>
                <div>
                    <div style={S.noorResultsTitle}>Noor a analyse {noorDecisions.length} don(s)</div>
                    <div style={S.noorResultsSub}>Confirmez ou ignorez chaque decision proposee.</div>
                </div>
            </div>

            <div style={S.noorResultsList}>
                {noorDecisions.map(decision => (
                    <div key={decision.idDon} style={S.noorDecisionRow}>
                        <div style={S.noorDecisionInfo}>
                            <span style={{
                                ...S.noorDecisionBadge,
                                ...(decision.decision === "VALIDER" ? S.noorDecisionBadgeOk : S.noorDecisionBadgeKo)
                            }}>
                                {decision.decision === "VALIDER" ? <Check size={15} /> : <X size={15} />}
                            </span>
                            <div>
                                <div style={S.noorDecisionTitle}>
                                    Don #{decision.idDon} - {decision.decision}
                                </div>
                                <div style={S.noorDecisionMotif}>{decision.motif}</div>
                            </div>
                        </div>
                        <div style={S.noorDecisionActions}>
                            <button
                                onClick={() => onApplyDecision(decision)}
                                style={{
                                    ...S.actOk,
                                    background: decision.decision === "VALIDER"
                                        ? "linear-gradient(180deg, #10B981, #059669)"
                                        : `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`
                                }}
                            >
                                <Check size={14} /> Confirmer
                            </button>
                            <button onClick={() => onIgnoreDecision(decision.idDon)} style={S.actKo}>
                                <X size={14} /> Ignorer
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button onClick={onCloseNoor} style={S.noorCloseBtn}>Fermer Noor</button>
        </section>
    );
}

function AIAssistancePage({ videoIndex, setVideoIndex }) {
    const currentVideo = noorVideos[videoIndex];
    const goVideo = (direction) => {
        setVideoIndex((index) => (index + direction + noorVideos.length) % noorVideos.length);
    };

    return (
        <div style={S.aiPage} className="fb-ai-page">
            <section style={S.aiHero}>
                <div>
                    <div style={S.heroEyebrow}>Assistance IA</div>
                    <h1 style={S.aiTitle}>Noor, l'assistante intelligente de Food Bridge</h1>
                    <p style={S.aiSub}>
                        Noor accompagne l'administrateur dans la validation des dons alimentaires:
                        elle analyse les donnees, repere les risques et prepare des recommandations rapides.
                    </p>
                    <div style={S.aiHeroActions}>
                        <Btn3D primary>Analyser les dons</Btn3D>
                        <Btn3D>Voir la roadmap</Btn3D>
                    </div>
                </div>

                <div style={S.aiOrbCard}>
                    <div style={S.aiOrb}>
                        <Sparkles size={42} />
                    </div>
                    <div style={S.aiOrbTitle}>Noor</div>
                    <div style={S.aiOrbSub}>Validation assistee par IA</div>
                </div>
            </section>

            <section style={S.aiGrid}>
                {noorWork.map(({ title, text, icon: Icon }, i) => (
                    <div key={title} style={{ ...S.aiInfoCard, animationDelay: `${i * 80}ms` }} className="fb-ai-card">
                        <div style={S.aiInfoIcon}><Icon size={20} /></div>
                        <h3 style={S.aiInfoTitle}>{title}</h3>
                        <p style={S.aiInfoText}>{text}</p>
                    </div>
                ))}
            </section>

            <section style={S.aiSplit}>
                <Card title="Son travail aujourd'hui" subtitle="Ce que Noor peut deja aider a faire">
                    <div style={S.aiChecklist}>
                        {[
                            "Analyser les dons en attente de validation",
                            "Expliquer chaque decision avec un motif court",
                            "Aider l'admin a confirmer ou ignorer une recommandation",
                            "Reduire le temps passe sur les controles repetitifs",
                        ].map(item => (
                            <div key={item} style={S.aiCheckRow}>
                                <Check size={15} color={COLORS.red} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Fonctionnalites futures" subtitle="Roadmap IA prevue">
                    <div style={S.aiRoadmap}>
                        {noorFuture.map((item, i) => (
                            <div key={item} style={S.aiRoadRow}>
                                <span style={S.aiRoadIndex}>{String(i + 1).padStart(2, "0")}</span>
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </section>

            <section style={S.videoSection}>
                <div style={S.videoHead}>
                    <div>
                        <div style={S.cardTitle}>Videos de demonstration</div>
                        <div style={S.cardSub}>Carrousel prevu pour vos 3 videos Noor</div>
                    </div>
                    <div style={S.carouselBtns}>
                        <IconBtn title="Video precedente" onClick={() => goVideo(-1)}>
                            <ChevronLeft size={18} />
                        </IconBtn>
                        <IconBtn title="Video suivante" onClick={() => goVideo(1)}>
                            <ChevronRight size={18} />
                        </IconBtn>
                    </div>
                </div>

                <div style={S.videoFrame} className="fb-video-frame">
                    {currentVideo.src ? (
                        <video key={currentVideo.src} controls style={S.video}>
                            <source src={currentVideo.src} />
                        </video>
                    ) : (
                        <div style={S.videoPlaceholder}>
                            <div style={S.videoPlay}><Sparkles size={28} /></div>
                            <div style={S.videoTitle}>{currentVideo.title}</div>
                            <div style={S.videoCaption}>{currentVideo.caption}</div>
                        </div>
                    )}
                </div>

                <div style={S.videoDots}>
                    {noorVideos.map((video, i) => (
                        <button
                            key={video.title}
                            onClick={() => setVideoIndex(i)}
                            style={{ ...S.videoDot, ...(i === videoIndex ? S.videoDotActive : {}) }}
                            aria-label={`Afficher ${video.title}`}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
}

function StatCard({ s, i }) {
    const Icon = s.icon;
    const up = s.delta >= 0;
    return (
        <div style={{ ...S.stat, animationDelay: `${i * 80}ms` }} className="fb-stat">
            <div style={S.statHead}>
                <div style={{ ...S.statIcon, background: s.color, color: "#fff" }}>
                    <Icon size={18} />
                </div>
                <span style={{ ...S.delta, color: up ? COLORS.red : COLORS.black, background: up ? "rgba(215,38,61,0.08)" : "rgba(0,0,0,0.06)" }}>
                    {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {s.delta > 0 ? "+" : ""}{s.delta}%
                </span>
            </div>
            <div style={S.statValue}>{s.value.toLocaleString("fr-FR")}</div>
            <div style={S.statLabel}>{s.label}</div>

            <div style={S.statSpark}>
                <ResponsiveContainer>
                    <AreaChart data={spark(i)}>
                        <defs>
                            <linearGradient id={`sp${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={s.color} stopOpacity={0.45} />
                                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="y" stroke={s.color} strokeWidth={2} fill={`url(#sp${i})`} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div style={S.progress}>
                <div style={{ ...S.progressBar, width: `${s.progress}%`, background: s.color }} />
            </div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 6 }}>Objectif mensuel · {s.progress}%</div>
        </div>
    );
}

function PendingDonsCard({ donsEnAttente, loading, onActiverNoor, noorLoading, onValiderDon, onRefuserDon, onSelectDon }) {
    return (
        <Card
            title="Dons en attente de validation"
            subtitle={`${donsEnAttente.length} don(s) en attente`}
        >
            <div style={S.noorCardAction}>
                <button
                    onClick={onActiverNoor}
                    disabled={noorLoading}
                    style={{
                        ...S.noorFloatBtn,
                        ...(noorLoading ? S.noorFloatBtnLoading : {}),
                    }}
                    className="fb-noor-float"
                >
                    <span style={S.noorFloatIcon} className="fb-noor-spark"><Sparkles size={18} /></span>
                    <span>{noorLoading ? "Noor analyse..." : "Activer Noor"}</span>
                </button>
            </div>

            {loading ? (
                <div style={S.emptyState}>Chargement...</div>
            ) : donsEnAttente.length === 0 ? (
                <div style={S.emptyState}>
                    <Check size={28} color={COLORS.red} />
                    <div style={{ marginTop: 8 }}>Aucun don en attente</div>
                </div>
            ) : (
                <div style={S.pendingTableWrap}>
                    <DonsTable
                        dons={donsEnAttente}
                        showActions
                        onValiderDon={onValiderDon}
                        onRefuserDon={onRefuserDon}
                        onSelectDon={onSelectDon}
                    />
                </div>
            )}
        </Card>
    );
}

function formatDonStatus(statut) {
    if (!statut || statut === "TOUS") return "Tous les statuts";
    return String(statut).replaceAll("_", " ");
}

function DonStatusBadge({ statut }) {
    const isPending = statut === "En_attente_de_validation";
    const isValid = String(statut || "").includes("Valid");
    const isRefused = String(statut || "").includes("Refus");
    return (
        <span style={{
            ...S.pending,
            background: isPending
                ? "rgba(245,158,11,.1)"
                : isValid
                    ? "rgba(16,185,129,.1)"
                    : isRefused
                        ? "rgba(239,68,68,.1)"
                        : "rgba(0,0,0,.06)",
            color: isPending ? "#B45309" : isValid ? "#059669" : isRefused ? "#DC2626" : COLORS.muted,
        }}>
            {isPending ? <Clock size={12} /> : isValid ? <Check size={12} /> : isRefused ? <X size={12} /> : <Package size={12} />}
            {formatDonStatus(statut)}
        </span>
    );
}

function escapeHtml(value) {
    return String(value ?? "-")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function getDonDetails(don) {
    return [
        ["Identifiant", `#${don.idDon}`],
        ["Donateur", [don.prenomDonateur, don.nomDonateur].filter(Boolean).join(" ") || don.nomDonateur || "-"],
        ["Type d'aliment", don.typeAliment],
        ["Quantite", `${don.quantite ?? "-"} ${don.unite || ""}`.trim()],
        ["Date publication", don.datePublication],
        ["Date peremption", don.datePeremption],
        ["Localisation", don.localisation],
        ["Statut", formatDonStatus(don.statut)],
        ["Etat alimentaire", don.etatAliment],
        ["Description", don.description],
        ["Notes", don.notes],
        ["Motif refus", don.motifRefus],
    ];
}

function downloadDonPdf(don) {
    const rows = getDonDetails(don);
    const printable = window.open("", "_blank", "width=900,height=1100");
    if (!printable) return;
    const photo = don.urlPhoto1
        ? (don.urlPhoto1.startsWith("http") ? don.urlPhoto1 : `http://localhost:8085${don.urlPhoto1}`)
        : "";

    printable.document.write(`
        <!doctype html>
        <html>
        <head>
          <title>Don ${escapeHtml(don.idDon)} - Food Bridge</title>
          <style>
            @page { size: A4; margin: 18mm; }
            * { box-sizing: border-box; }
            body { margin: 0; font-family: 'Segoe UI', Arial, sans-serif; color: #1d1d1f; background: #f5efe6; }
            .sheet { background: #fff; border: 1px solid rgba(188,55,46,.16); border-radius: 8px; padding: 28px; }
            .brand { font-size: 36px; color: #bc372e; font-family: cursive; margin-bottom: 4px; }
            .head { display: flex; justify-content: space-between; gap: 20px; border-bottom: 1px solid rgba(188,55,46,.18); padding-bottom: 18px; margin-bottom: 20px; }
            h1 { margin: 0; font-size: 24px; font-weight: 600; }
            .status { display: inline-block; padding: 8px 12px; border-radius: 999px; background: rgba(188,55,46,.1); color: #bc372e; font-weight: 700; font-size: 12px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
            .item { border: 1px solid rgba(188,55,46,.12); border-radius: 8px; padding: 12px; background: #fffaf6; }
            .label { font-size: 11px; color: #777; text-transform: uppercase; font-weight: 700; margin-bottom: 5px; }
            .value { font-size: 14px; line-height: 1.45; font-weight: 500; }
            .photo { margin-top: 18px; border-radius: 8px; max-width: 220px; max-height: 180px; object-fit: cover; border: 1px solid rgba(188,55,46,.14); }
            .foot { margin-top: 24px; padding-top: 14px; border-top: 1px solid rgba(188,55,46,.14); color: #777; font-size: 11px; }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="head">
              <div>
                <div class="brand">Food Bridge</div>
                <h1>Details du don #${escapeHtml(don.idDon)}</h1>
              </div>
              <div><span class="status">${escapeHtml(formatDonStatus(don.statut))}</span></div>
            </div>
            <div class="grid">
              ${rows.map(([label, value]) => `
                <div class="item">
                  <div class="label">${escapeHtml(label)}</div>
                  <div class="value">${escapeHtml(value)}</div>
                </div>
              `).join("")}
            </div>
            ${photo ? `<img class="photo" src="${escapeHtml(photo)}" alt="Photo du don" />` : ""}
            <div class="foot">Document genere depuis Food Bridge.</div>
          </div>
          <script>
            window.onload = () => {
              window.focus();
              window.print();
            };
          </script>
        </body>
        </html>
    `);
    printable.document.close();
}

function DonDetailsCard({ don, onClose }) {
    const photo = don.urlPhoto1
        ? (don.urlPhoto1.startsWith("http") ? don.urlPhoto1 : `http://localhost:8085${don.urlPhoto1}`)
        : "";
    const details = getDonDetails(don);

    return (
        <section style={S.donDetailsCard} className="fb-card">
            <div style={S.donDetailsAccent} />
            <div style={S.donDetailsHead}>
                <div>
                    <div style={S.heroEyebrow}>Details du don</div>
                    <h2 style={S.donDetailsTitle}>Don #{don.idDon} - {don.typeAliment || "Aliment"}</h2>
                    <div style={S.donDetailsMeta}>
                        {[don.prenomDonateur, don.nomDonateur].filter(Boolean).join(" ") || "Donateur inconnu"} · {don.localisation || "Localisation non renseignee"}
                    </div>
                </div>
                <div style={S.donDetailsActions}>
                    <button type="button" style={S.pdfBtn} onClick={() => downloadDonPdf(don)}>
                        <Download size={15} /> Telecharger PDF
                    </button>
                    <button type="button" style={S.detailCloseBtn} onClick={onClose}>
                        <X size={16} />
                    </button>
                </div>
            </div>

            <div style={S.donDetailsBody}>
                {photo ? (
                    <img src={photo} alt="Don" style={S.donDetailsPhoto} />
                ) : (
                    <div style={S.donDetailsPhotoEmpty}>
                        <Package size={28} />
                        <span>Photo absente</span>
                    </div>
                )}
                <div style={S.donDetailsGrid}>
                    {details.map(([label, value]) => (
                        <div key={label} style={S.donDetailItem}>
                            <span style={S.donDetailLabel}>{label}</span>
                            <span style={S.donDetailValue}>{value || "-"}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function DonsTable({ dons, emptyText = "Aucun don", showActions = false, onValiderDon, onRefuserDon, onSelectDon }) {
    if (!dons || dons.length === 0) {
        return <div style={S.emptyState}>{emptyText}</div>;
    }

    return (
        <div style={{ overflowX: "auto" }}>
            <table style={{ ...S.table, minWidth: showActions ? 980 : 760 }}>
                <thead>
                    <tr>
                        <th style={S.th}>#</th>
                        <th style={S.th}>Donateur</th>
                        <th style={S.th}>Type</th>
                        <th style={S.th}>Quantite</th>
                        <th style={S.th}>Publication</th>
                        <th style={S.th}>Peremption</th>
                        <th style={S.th}>Localisation</th>
                        <th style={S.th}>Photo</th>
                        <th style={S.th}>Statut</th>
                        {showActions && <th style={S.th}>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {dons.map((d, i) => {
                        const pending = d.statut === "En_attente_de_validation";
                        return (
                            <tr
                                key={d.idDon}
                                style={{ ...S.tr, cursor: "pointer" }}
                                className="fb-row"
                                onClick={() => onSelectDon?.(d)}
                                title="Cliquer pour afficher les details"
                            >
                                <td style={S.td}>{String(i + 1).padStart(2, "0")}</td>
                                <td style={S.td}>{[d.prenomDonateur, d.nomDonateur].filter(Boolean).join(" ") || "-"}</td>
                                <td style={S.td}><span style={S.tag}>{d.typeAliment || "-"}</span></td>
                                <td style={S.td}>{d.quantite ?? "-"} {d.unite || ""}</td>
                                <td style={S.td}>{d.datePublication || "-"}</td>
                                <td style={S.td}>{d.datePeremption || "-"}</td>
                                <td style={S.td}>{d.localisation || "-"}</td>
                                <td style={S.td}>
                                    {d.urlPhoto1 ? (
                                        <img
                                            src={d.urlPhoto1.startsWith("http") ? d.urlPhoto1 : `http://localhost:8085${d.urlPhoto1}`}
                                            alt="photo"
                                            style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 8 }}
                                        />
                                    ) : (
                                        <span style={{ color: COLORS.muted, fontSize: 12 }}>Absente</span>
                                    )}
                                </td>
                                <td style={S.td}><DonStatusBadge statut={d.statut} /></td>
                                {showActions && (
                                    <td style={S.td}>
                                        {pending ? (
                                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                <button style={S.actOk} onClick={(e) => { e.stopPropagation(); onValiderDon(d.idDon); }}><Check size={14} /> Valider</button>
                                                <button style={S.actKo} onClick={(e) => { e.stopPropagation(); onRefuserDon(d.idDon); }}><X size={14} /> Refuser</button>
                                            </div>
                                        ) : (
                                            <span style={{ color: COLORS.muted, fontSize: 12 }}>Traite</span>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function Card({ title, subtitle, children, onVoirTout, voirTout }) {
    return (
        <div style={S.card} className="fb-card">
            <div style={S.cardHead}>
                <div>
                    <div style={S.cardTitle}>{title}</div>
                    {subtitle && <div style={S.cardSub}>{subtitle}</div>}
                </div>
                {onVoirTout && (
                    <button style={S.cardMore} onClick={onVoirTout}>
                        {voirTout ? "Réduire" : "Voir tout"} <ArrowUpRight size={14} />
                    </button>
                )}
            </div>
            {children}
        </div>
    );
}

function Leaderboard({ title, items, accent, onVoirTout, voirTout }) {
    const icons = [Crown, Trophy, Medal];
    return (
        <Card
            title={title}
            subtitle="Classement du mois"
            onVoirTout={onVoirTout}
            voirTout={voirTout}
        >
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {items.map((it, i) => {
                    const Ico = icons[i] || Package;
                    return (
                        <li key={it.id ?? `${it.name}-${i}`} style={S.leadRow} className="fb-row">
                            <div style={{ ...S.rank, background: i < 3 ? accent : "rgba(0,0,0,0.06)", color: i < 3 ? "#fff" : COLORS.ink }}>
                                {i < 3 ? <Ico size={13} /> : i + 1}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.name}</div>
                                <div style={{ fontSize: 11, color: COLORS.muted }}>{it.value} pts · {it.trend}</div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </Card>
    );
}

function IconBtn({ children, onClick, title }) {
    return <button title={title} onClick={onClick} style={S.iconBtn} className="fb-icon">{children}</button>;
}

function Btn3D({ children, primary }) {
    return (
        <button style={{ ...S.btn3d, ...(primary ? S.btn3dPrimary : {}) }} className="fb-btn3d">
            {children}
        </button>
    );
}

/* ============== GLOBAL STYLE & ANIMATIONS ============== */
function GlobalStyle() {
    return (
        <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Poppins:wght@300;400;500;600;700;800&display=swap');
            * { box-sizing: border-box; }
            body { margin: 0; font-family: 'Poppins', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif; -webkit-font-smoothing: antialiased; }

            @keyframes fbFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes fbPop    { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
            @keyframes fbDot    { 0%,100% { transform: scale(1); } 50% { transform: scale(1.4); } }
            @keyframes fbHealthFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }

            .fb-stat  { animation: fbFadeUp .6s cubic-bezier(.2,.7,.2,1) both; transition: transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s; }
            .fb-stat:hover  { transform: translateY(-6px) rotateX(2deg) rotateY(-1deg); box-shadow: 0 30px 60px -20px rgba(215,38,61,.25), 0 10px 25px -10px rgba(0,0,0,.12); }
            .fb-card  { animation: fbPop .5s ease both; transition: transform .3s, box-shadow .3s; }
            .fb-card:hover  { box-shadow: 0 24px 60px -28px rgba(0,0,0,.22); }
            .fb-row   { transition: transform .25s, background .25s; }
            .fb-row:hover { transform: translateX(4px); background: rgba(215,38,61,.05); }
            .fb-icon  { transition: transform .25s, box-shadow .25s, background .25s; }
            .fb-icon:hover  { transform: translateY(-2px); box-shadow: 0 8px 20px -8px rgba(0,0,0,.25); }
            .fb-btn3d { transition: transform .2s cubic-bezier(.2,.7,.2,1), box-shadow .2s; }
            .fb-btn3d:hover  { transform: translateY(-2px); }
            .fb-btn3d:active { transform: translateY(1px); }
            .fb-ai-page { animation: fbFadeUp .55s cubic-bezier(.2,.7,.2,1) both; }
            .fb-ai-card { animation: fbFadeUp .55s cubic-bezier(.2,.7,.2,1) both; }
            .fb-video-frame { animation: fbPop .45s ease both; }
            .fb-health-ring { animation: fbHealthFloat 4s ease-in-out infinite; }
            .fb-noor-float { isolation: isolate; transform-style: preserve-3d; }
            .fb-noor-float::before {
                content: "";
                position: absolute;
                inset: 2px 10px auto;
                height: 48%;
                border-radius: inherit;
                background: linear-gradient(180deg, rgba(255,255,255,.38), rgba(255,255,255,0));
                pointer-events: none;
                z-index: 0;
            }
            .fb-noor-float > span { position: relative; z-index: 1; }
            .fb-noor-float::after {
                content: "";
                position: absolute;
                left: 12px;
                right: 12px;
                bottom: -9px;
                height: 12px;
                border-radius: 999px;
                background: rgba(92,10,22,.36);
                filter: blur(8px);
                transform: translateZ(-1px);
                transition: transform .22s cubic-bezier(.2,.7,.2,1), opacity .22s;
                z-index: -2;
            }
            .fb-noor-float:hover:not(:disabled) {
                transform: translateY(-4px) rotateX(7deg);
                box-shadow: 0 12px 0 -5px rgba(92,10,22,.64), 0 22px 42px -16px rgba(215,38,61,.65), inset 0 1px 0 rgba(255,255,255,.42), inset 0 -4px 0 rgba(0,0,0,.2);
            }
            .fb-noor-float:hover:not(:disabled)::after { transform: translateY(5px) scale(1.08); opacity: .72; }
            .fb-noor-float:active:not(:disabled) {
                transform: translateY(2px) rotateX(0);
                box-shadow: 0 4px 0 -2px rgba(92,10,22,.7), 0 12px 26px -16px rgba(215,38,61,.62), inset 0 2px 5px rgba(0,0,0,.18);
            }
            .fb-noor-float:disabled { transform: translateY(0); }
            .fb-noor-float .fb-noor-spark { transition: transform .22s cubic-bezier(.2,.7,.2,1), box-shadow .22s; }
            .fb-noor-float:hover:not(:disabled) .fb-noor-spark { transform: rotate(-10deg) translateZ(8px) scale(1.08); }

            input:focus, button:focus { outline: none; }
            ::-webkit-scrollbar { width: 8px; height: 8px; }
            ::-webkit-scrollbar-thumb { background: rgba(0,0,0,.15); border-radius: 8px; }
        `}</style>
    );
}

/* ============== STYLES ============== */
const tooltipStyle = {
    background: "rgba(255,255,255,0.95)",
    border: `1px solid ${COLORS.line}`,
    borderRadius: 12,
    boxShadow: "0 10px 30px -10px rgba(0,0,0,.15)",
    fontSize: 12,
};

const S = {
    page: {
        minHeight: "100vh",
        background: `radial-gradient(1200px 600px at -10% -10%, ${COLORS.beige} 0%, transparent 60%),
                     radial-gradient(900px 500px at 110% 10%, rgba(215,38,61,0.08) 0%, transparent 60%),
                     linear-gradient(180deg, #FBF8F2 0%, #F5EFE6 100%)`,
        color: COLORS.ink,
    },

    /* SIDEBAR */
    sidebar: {
        position: "fixed", top: 0, left: 0, bottom: 0,
        background: "rgba(255,255,255,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        borderRight: `1px solid ${COLORS.line}`,
        padding: "20px 12px", display: "flex", flexDirection: "column", gap: 8,
        transition: "width .35s cubic-bezier(.2,.7,.2,1)", zIndex: 20,
        boxShadow: "0 10px 40px -20px rgba(0,0,0,.08)",
    },
    brandWrap: { display: "flex", alignItems: "center", padding: "6px 10px 18px", borderBottom: `1px solid ${COLORS.line}`, marginBottom: 8, overflow: "hidden" },
    brand: { fontFamily: "'Mrs Saint Delafield', cursive", fontSize: 40, color: "#bc372e", lineHeight: 1, whiteSpace: "nowrap" },
    nav: { display: "flex", flexDirection: "column", gap: 4, flex: 1, overflowY: "auto" },
    navBtn: {
        display: "flex", alignItems: "center", gap: 12, padding: "11px 12px",
        background: "transparent", border: "none", borderRadius: 12, cursor: "pointer",
        color: COLORS.ink, fontSize: 13.5, fontWeight: 500, transition: "all .25s", position: "relative",
    },
    navBtnActive: {
        background: `linear-gradient(135deg, rgba(215,38,61,0.12), rgba(215,38,61,0.04))`,
        color: COLORS.red, fontWeight: 600,
        boxShadow: "inset 0 0 0 1px rgba(215,38,61,0.18)",
    },
    navLabel: { whiteSpace: "nowrap" },
    navActiveBar: { position: "absolute", right: 8, width: 6, height: 6, borderRadius: 99, background: COLORS.red, boxShadow: `0 0 0 4px rgba(215,38,61,.18)` },
    collapseBtn: {
        marginTop: 8, alignSelf: "center", width: 28, height: 28, borderRadius: 99,
        border: `1px solid ${COLORS.line}`, background: "#fff", cursor: "pointer",
        display: "grid", placeItems: "center", color: COLORS.ink,
        boxShadow: "0 4px 10px -4px rgba(0,0,0,.15)",
    },

    /* MAIN */
    main: { padding: "20px 28px 60px", transition: "margin-left .35s cubic-bezier(.2,.7,.2,1)" },

    /* TOPBAR */
    topbar: {
        position: "sticky", top: 12, zIndex: 10,
        display: "flex", alignItems: "center", gap: 16, justifyContent: "space-between",
        background: "rgba(255,255,255,0.7)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
        border: `1px solid ${COLORS.line}`, borderRadius: 18, padding: "10px 14px",
        boxShadow: "0 10px 40px -25px rgba(0,0,0,.25)",
    },
    searchWrap: {
        display: "flex", alignItems: "center", gap: 8, flex: 1, maxWidth: 460,
        background: "rgba(0,0,0,0.04)", borderRadius: 12, padding: "8px 12px",
    },
    search: { flex: 1, border: "none", background: "transparent", fontSize: 13, color: COLORS.ink },
    kbd: { fontSize: 10, padding: "2px 6px", borderRadius: 6, background: "#fff", border: `1px solid ${COLORS.line}`, color: COLORS.muted },
    topRight: { display: "flex", alignItems: "center", gap: 10 },
    iconBtn: {
        width: 38, height: 38, borderRadius: 12, border: `1px solid ${COLORS.line}`,
        background: "#fff", display: "grid", placeItems: "center", cursor: "pointer", color: COLORS.ink, position: "relative",
    },
    dot: {
        position: "absolute", top: 8, right: 9, width: 8, height: 8, borderRadius: 99,
        background: COLORS.red, boxShadow: `0 0 0 3px #fff`, animation: "fbDot 1.6s ease-in-out infinite",
    },
    profile: {
        display: "flex", alignItems: "center", gap: 10, padding: "4px 10px 4px 4px",
        background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 99,
        cursor: "pointer", fontFamily: "inherit",
    },
    avatar: {
        width: 32, height: 32, borderRadius: 99,
        background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.black})`,
        color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700,
    },
    logout: {
        display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", border: "none", cursor: "pointer",
        borderRadius: 12, fontSize: 12.5, fontWeight: 600, color: "#fff",
        background: `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`,
        boxShadow: "0 8px 16px -6px rgba(215,38,61,.5), inset 0 -2px 0 rgba(0,0,0,.18)",
    },

    toast: {
        position: "fixed", top: 24, right: 24, zIndex: 100,
        background: COLORS.ink, color: "#fff", padding: "12px 18px", borderRadius: 12,
        boxShadow: "0 20px 40px -10px rgba(0,0,0,.4)", animation: "fbFadeUp .4s ease both", fontSize: 13,
    },

    /* HERO */
    hero: {
        marginTop: 22, padding: "26px 28px",
        background: `linear-gradient(135deg, #fff 0%, ${COLORS.beige} 100%)`,
        border: `1px solid ${COLORS.line}`, borderRadius: 24,
        display: "grid", gridTemplateColumns: "1fr 220px", gap: 20, alignItems: "center",
        boxShadow: "0 30px 60px -30px rgba(0,0,0,.15)", position: "relative", overflow: "hidden",
    },
    heroEyebrow: { fontSize: 12, color: COLORS.red, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 },
    heroTitle: { margin: "8px 0 6px", fontSize: 28, lineHeight: 1.15, color: COLORS.ink, fontWeight: 700, letterSpacing: -0.5 },
    heroSub: { margin: 0, color: COLORS.muted, fontSize: 14, maxWidth: 560 },
    heroBtns: { display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" },
    heroRing: {
        width: 220,
        height: 220,
        position: "relative",
        justifySelf: "end",
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(145deg, rgba(255,255,255,.92), rgba(245,239,230,.72))",
        border: "1px solid rgba(255,255,255,.8)",
        boxShadow: "0 24px 46px -26px rgba(14,14,16,.34), inset 0 2px 0 rgba(255,255,255,.9), inset 0 -8px 18px rgba(14,14,16,.055)",
        overflow: "visible",
    },
    heroRingHalo: {
        position: "absolute",
        inset: 13,
        borderRadius: 999,
        background: "radial-gradient(circle, rgba(255,255,255,.86) 0%, rgba(255,255,255,.64) 47%, rgba(215,38,61,.08) 70%, rgba(215,38,61,0) 100%)",
        boxShadow: "inset 0 0 24px rgba(255,255,255,.85)",
        pointerEvents: "none",
    },
    heroRingTicks: { position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" },
    heroRingTick: { position: "absolute", width: 3, height: 12, borderRadius: 99, background: "rgba(14,14,16,.14)", transformOrigin: "50% 110px" },
    heroRingLabel: {
        position: "absolute",
        inset: 43,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        borderRadius: 999,
        background: "linear-gradient(180deg, #fff, rgba(255,255,255,.72))",
        border: "1px solid rgba(255,255,255,.85)",
        boxShadow: "0 12px 28px -22px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.9)",
    },
    heroRingScore: { color: COLORS.ink, fontSize: 36, lineHeight: 1, fontWeight: 800, letterSpacing: 0 },
    heroRingPercent: { marginLeft: 2, color: COLORS.red, fontSize: 16, fontWeight: 800 },
    heroRingText: { marginTop: 5, color: COLORS.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: .7 },
    heroRingStatus: {
        marginTop: 8,
        padding: "4px 10px",
        borderRadius: 999,
        color: COLORS.redDeep,
        background: "rgba(215,38,61,.09)",
        fontSize: 10.5,
        fontWeight: 800,
    },
    noorFeature: {
        marginTop: 22, height: 260, padding: 24,
        border: `1px solid ${COLORS.line}`, borderRadius: 22,
        display: "flex", alignItems: "flex-end",
        boxShadow: "0 18px 48px -28px rgba(0,0,0,.28)",
        position: "relative", overflow: "hidden", background: COLORS.ink,
    },
    noorFeatureVideo: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
    noorFeatureOverlay: {
        position: "absolute", inset: 0,
        background: "linear-gradient(90deg, rgba(14,14,16,.82) 0%, rgba(14,14,16,.48) 45%, rgba(14,14,16,.12) 100%)",
    },
    noorFeatureText: { position: "relative", zIndex: 1, maxWidth: 620 },
    noorFeatureEyebrow: { fontSize: 12, color: "#fff", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, opacity: 0.9 },
    noorFeatureTitle: { margin: "7px 0 7px", fontSize: 28, lineHeight: 1.12, color: "#fff", fontWeight: 800 },
    noorFeatureSub: { margin: 0, color: "rgba(255,255,255,.78)", fontSize: 13.5, lineHeight: 1.55 },

    /* AI ASSISTANCE */
    aiPage: { marginTop: 22, display: "flex", flexDirection: "column", gap: 18 },
    aiHero: {
        padding: "30px 30px",
        background: `linear-gradient(135deg, #fff 0%, ${COLORS.beige} 58%, rgba(215,38,61,0.08) 100%)`,
        border: `1px solid ${COLORS.line}`, borderRadius: 24,
        display: "grid", gridTemplateColumns: "minmax(0, 1fr) 260px", gap: 24, alignItems: "center",
        boxShadow: "0 30px 60px -30px rgba(0,0,0,.15)", overflow: "hidden",
    },
    aiTitle: { margin: "8px 0 8px", fontSize: 32, lineHeight: 1.12, color: COLORS.ink, fontWeight: 800 },
    aiSub: { margin: 0, color: COLORS.muted, fontSize: 14.5, lineHeight: 1.65, maxWidth: 680 },
    aiHeroActions: { display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" },
    aiOrbCard: {
        minHeight: 220, borderRadius: 22, border: `1px solid ${COLORS.line}`,
        background: "rgba(255,255,255,0.72)", display: "grid", placeItems: "center", alignContent: "center",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.8), 0 20px 45px -28px rgba(0,0,0,.35)",
    },
    aiOrb: {
        width: 96, height: 96, borderRadius: 24, display: "grid", placeItems: "center",
        color: "#fff", background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.black})`,
        boxShadow: "0 18px 35px -16px rgba(215,38,61,.7), inset 0 -4px 0 rgba(0,0,0,.22)",
    },
    aiOrbTitle: { marginTop: 16, fontSize: 24, fontWeight: 800, color: COLORS.ink },
    aiOrbSub: { marginTop: 4, fontSize: 12, color: COLORS.muted },
    aiGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 },
    aiInfoCard: {
        background: "rgba(255,255,255,0.85)", backdropFilter: "blur(14px)",
        border: `1px solid ${COLORS.line}`, borderRadius: 20, padding: 18,
        boxShadow: "0 14px 40px -24px rgba(0,0,0,.18)",
    },
    aiInfoIcon: {
        width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center",
        color: "#fff", background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.redDeep})`,
        boxShadow: "inset 0 -2px 0 rgba(0,0,0,.18), 0 8px 16px -6px rgba(215,38,61,.45)",
    },
    aiInfoTitle: { margin: "14px 0 6px", fontSize: 15, color: COLORS.ink },
    aiInfoText: { margin: 0, color: COLORS.muted, fontSize: 13, lineHeight: 1.6 },
    aiSplit: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 },
    aiChecklist: { display: "flex", flexDirection: "column", gap: 10 },
    aiCheckRow: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, background: "rgba(215,38,61,.05)", color: COLORS.ink, fontSize: 13 },
    aiRoadmap: { display: "flex", flexDirection: "column", gap: 10 },
    aiRoadRow: { display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12, background: "#fff", border: `1px solid ${COLORS.line}`, color: COLORS.ink, fontSize: 13 },
    aiRoadIndex: { width: 30, height: 30, borderRadius: 10, display: "grid", placeItems: "center", flexShrink: 0, background: COLORS.ink, color: "#fff", fontSize: 11, fontWeight: 700 },
    adminProfilePage: { marginTop: 22, display: "grid", gridTemplateColumns: "minmax(320px, 420px) minmax(360px, 1fr)", gap: 18, alignItems: "stretch" },
    adminProfileBadge: {
        padding: 24,
        borderRadius: 22,
        textAlign: "center",
        background: "linear-gradient(145deg, rgba(255,255,255,.92), rgba(245,239,230,.9))",
        border: "1px solid rgba(255,255,255,.72)",
        boxShadow: "0 24px 54px -30px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.9), inset 0 -6px 14px rgba(0,0,0,.04)",
    },
    adminBadgeSlot: { width: 62, height: 6, borderRadius: 99, margin: "0 auto 22px", background: "rgba(14,14,16,.1)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.12)" },
    adminProfileKicker: { color: COLORS.red, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 },
    adminProfileAvatar: {
        width: 112,
        height: 112,
        borderRadius: 999,
        margin: "18px auto 14px",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        color: "#fff",
        fontSize: 34,
        fontWeight: 800,
        background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.black})`,
        border: "5px solid #fff",
        boxShadow: "0 14px 30px -14px rgba(215,38,61,.7), inset 0 3px 0 rgba(255,255,255,.24)",
    },
    adminProfileAvatarImg: { width: "100%", height: "100%", objectFit: "cover" },
    adminProfileName: { margin: "0 0 4px", color: COLORS.ink, fontSize: 24, lineHeight: 1.15, fontWeight: 800 },
    adminProfileEmail: { margin: "0 0 12px", color: COLORS.muted, fontSize: 13, fontWeight: 500 },
    adminProfilePill: {
        display: "inline-flex",
        padding: "7px 16px",
        borderRadius: 999,
        color: "#fff",
        fontSize: 12,
        fontWeight: 800,
        background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.redDeep})`,
        boxShadow: "0 8px 18px -10px rgba(215,38,61,.75), inset 0 1px 0 rgba(255,255,255,.3)",
    },
    adminUpload: {
        display: "block",
        margin: "22px 0",
        padding: "12px 14px",
        borderRadius: 14,
        border: "2px dashed rgba(215,38,61,.24)",
        color: COLORS.red,
        background: "rgba(215,38,61,.035)",
        fontSize: 12,
        fontWeight: 700,
        cursor: "pointer",
    },
    adminInfoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, textAlign: "left" },
    adminInfoCell: { padding: "11px 12px", borderRadius: 13, background: "#fff", border: `1px solid ${COLORS.line}`, boxShadow: "0 3px 10px -8px rgba(0,0,0,.2)", minWidth: 0 },
    adminInfoLabel: { marginBottom: 3, color: COLORS.muted, fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: .5 },
    adminInfoValue: { color: COLORS.ink, fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    adminProfileForm: {
        padding: 24,
        borderRadius: 22,
        background: "rgba(255,255,255,.86)",
        backdropFilter: "blur(14px)",
        border: `1px solid ${COLORS.line}`,
        boxShadow: "0 24px 54px -34px rgba(0,0,0,.3)",
    },
    adminFormTitle: { margin: "6px 0 6px", color: COLORS.ink, fontSize: 24, lineHeight: 1.15, fontWeight: 800 },
    adminFormSub: { margin: "0 0 20px", color: COLORS.muted, fontSize: 13, lineHeight: 1.55 },
    adminFormGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    adminField: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 },
    adminFieldLabel: { color: COLORS.muted, fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: .5 },
    adminInput: {
        width: "100%",
        minHeight: 43,
        padding: "11px 13px",
        borderRadius: 12,
        border: `1px solid ${COLORS.line}`,
        background: "#fff",
        color: COLORS.ink,
        fontSize: 13,
        fontWeight: 600,
        boxShadow: "inset 0 2px 4px rgba(0,0,0,.035)",
    },
    adminSecurityBox: { marginTop: 16, padding: 16, borderRadius: 16, background: "rgba(14,14,16,.035)", border: `1px solid ${COLORS.line}` },
    adminSecurityTitle: { marginBottom: 12, color: COLORS.ink, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: .5 },
    adminOptional: { color: COLORS.muted, fontWeight: 600, textTransform: "none", letterSpacing: 0 },
    adminProfileMsg: { margin: "16px 0 12px", padding: "12px 14px", borderRadius: 12, fontSize: 13, fontWeight: 700, textAlign: "center" },
    adminProfileMsgOk: { background: "rgba(16,185,129,.1)", color: "#059669" },
    adminProfileMsgError: { background: "rgba(239,68,68,.1)", color: "#EF4444" },
    directoryPage: {
        marginTop: 22,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        fontFamily: "'Poppins', 'Segoe UI', sans-serif",
    },
    directoryHero: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 18,
        padding: "28px 30px",
        borderRadius: 8,
        background: `linear-gradient(135deg, #fff 0%, ${COLORS.beige} 68%, rgba(188,55,46,.10) 100%)`,
        border: "1px solid rgba(188,55,46,.12)",
        boxShadow: "0 22px 48px -36px rgba(0,0,0,.24)",
    },
    directoryTitle: { margin: "6px 0 6px", color: COLORS.ink, fontSize: 30, lineHeight: 1.15, fontWeight: 650, letterSpacing: 0 },
    directorySub: { margin: 0, color: COLORS.muted, fontSize: 13.5, lineHeight: 1.65, maxWidth: 680 },
    directoryCount: {
        minWidth: 104,
        minHeight: 82,
        borderRadius: 8,
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        background: `linear-gradient(145deg, ${COLORS.red}, ${COLORS.redDeep})`,
        color: "#fff",
        boxShadow: "0 14px 26px -16px rgba(188,55,46,.78), inset 0 1px 0 rgba(255,255,255,.28)",
    },
    directoryCountValue: { fontSize: 30, lineHeight: 1, fontWeight: 800 },
    directoryCountLabel: { marginTop: 4, fontSize: 11, fontWeight: 700, opacity: .82 },
    donsPage: {
        marginTop: 22,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        fontFamily: "'Poppins', 'Segoe UI', sans-serif",
    },
    donsHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 18,
        padding: "28px 30px",
        borderRadius: 8,
        background: `linear-gradient(135deg, #fff 0%, ${COLORS.beige} 68%, rgba(188,55,46,.08) 100%)`,
        border: "1px solid rgba(188,55,46,.12)",
        boxShadow: "0 22px 48px -36px rgba(0,0,0,.24)",
        transition: "transform .28s ease, box-shadow .28s ease",
    },
    donsTitle: { margin: "6px 0 6px", color: COLORS.ink, fontSize: 30, lineHeight: 1.15, fontWeight: 600, letterSpacing: 0 },
    donsSub: { margin: 0, color: COLORS.muted, fontSize: 13.5, lineHeight: 1.65, fontWeight: 400 },
    donsHeaderStat: {
        minWidth: 110,
        minHeight: 86,
        borderRadius: 8,
        display: "grid",
        placeItems: "center",
        background: `linear-gradient(145deg, ${COLORS.red}, ${COLORS.redDeep})`,
        color: "#fff",
        boxShadow: "0 14px 26px -16px rgba(188,55,46,.78), inset 0 1px 0 rgba(255,255,255,.28), inset 0 -4px 0 rgba(0,0,0,.16)",
    },
    donsHeaderValue: { display: "block", fontSize: 30, lineHeight: 1, fontWeight: 800 },
    donsHeaderLabel: { display: "block", marginTop: -12, fontSize: 11, fontWeight: 700, opacity: .82 },
    donsWorkspace: {
        display: "grid",
        gridTemplateColumns: "minmax(340px, .82fr) minmax(520px, 1.18fr)",
        gap: 18,
        alignItems: "start",
    },
    donsLeftPane: { minWidth: 0 },
    donsRightPane: { minWidth: 0, display: "flex", flexDirection: "column", gap: 16 },
    filterCard: {
        display: "flex",
        gap: 12,
        alignItems: "flex-end",
        flexWrap: "wrap",
        padding: 0,
        marginBottom: 0,
        borderRadius: 8,
        background: "transparent",
    },
    filterField: { display: "flex", flexDirection: "column", gap: 6, minWidth: 160 },
    filterLabel: { fontSize: 11, color: COLORS.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .5 },
    filterInput: {
        height: 40,
        border: "1px solid rgba(188,55,46,.16)",
        borderRadius: 8,
        background: "#fff",
        color: COLORS.ink,
        padding: "0 12px",
        outline: "none",
        fontSize: 13,
        fontWeight: 500,
        boxSizing: "border-box",
        transition: "border-color .22s ease, box-shadow .22s ease",
    },
    filterReset: {
        height: 40,
        border: "1px solid rgba(188,55,46,.22)",
        borderRadius: 8,
        background: "#fff",
        color: COLORS.red,
        padding: "0 14px",
        cursor: "pointer",
        fontWeight: 700,
        transition: "transform .22s ease, box-shadow .22s ease, background .22s ease",
    },
    donDetailsCard: {
        position: "relative",
        overflow: "hidden",
        padding: 22,
        borderRadius: 8,
        background: "#fff",
        border: "1px solid rgba(188,55,46,.13)",
        boxShadow: "0 24px 60px -38px rgba(0,0,0,.28)",
    },
    donDetailsAccent: {
        position: "absolute",
        inset: "0 auto 0 0",
        width: 5,
        background: `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`,
    },
    donDetailsHead: {
        display: "flex",
        justifyContent: "space-between",
        gap: 18,
        alignItems: "flex-start",
        paddingLeft: 8,
        marginBottom: 18,
    },
    donDetailsTitle: { margin: "5px 0 4px", color: COLORS.ink, fontSize: 24, lineHeight: 1.15, fontWeight: 600 },
    donDetailsMeta: { color: COLORS.muted, fontSize: 13, lineHeight: 1.5 },
    donDetailsActions: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" },
    pdfBtn: {
        minHeight: 40,
        border: "none",
        borderRadius: 8,
        padding: "0 14px",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.redDeep})`,
        color: "#fff",
        cursor: "pointer",
        fontWeight: 700,
        boxShadow: "0 12px 24px -16px rgba(188,55,46,.8)",
        transition: "transform .22s ease, box-shadow .22s ease",
    },
    detailCloseBtn: {
        width: 40,
        height: 40,
        border: "1px solid rgba(188,55,46,.16)",
        borderRadius: 8,
        display: "grid",
        placeItems: "center",
        background: "#fff",
        color: COLORS.red,
        cursor: "pointer",
    },
    donDetailsBody: {
        display: "grid",
        gridTemplateColumns: "minmax(220px, 280px) minmax(0, 1fr)",
        gap: 18,
        alignItems: "stretch",
    },
    donDetailsPhoto: {
        width: "100%",
        minHeight: 250,
        maxHeight: 330,
        objectFit: "cover",
        borderRadius: 8,
        border: "1px solid rgba(188,55,46,.12)",
        background: COLORS.beige,
    },
    donDetailsPhotoEmpty: {
        minHeight: 250,
        borderRadius: 8,
        border: "1px dashed rgba(188,55,46,.28)",
        background: COLORS.beige,
        color: COLORS.red,
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        gap: 10,
        fontWeight: 700,
    },
    donDetailsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 },
    donDetailItem: {
        padding: "12px 13px",
        borderRadius: 8,
        background: "#fffaf6",
        border: "1px solid rgba(188,55,46,.10)",
        minWidth: 0,
    },
    donDetailLabel: {
        display: "block",
        marginBottom: 5,
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: .5,
    },
    donDetailValue: { display: "block", color: COLORS.ink, fontSize: 13, fontWeight: 600, lineHeight: 1.45, overflowWrap: "anywhere" },
    noorResults: {
        padding: 18,
        borderRadius: 20,
        background: "linear-gradient(135deg, rgba(255,255,255,.92), rgba(255,245,246,.78))",
        border: "1px solid rgba(215,38,61,.16)",
        boxShadow: "0 18px 42px -30px rgba(215,38,61,.42)",
    },
    noorResultsHead: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14 },
    noorResultsIcon: {
        width: 42,
        height: 42,
        borderRadius: 15,
        display: "grid",
        placeItems: "center",
        color: "#fff",
        background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.redDeep})`,
        boxShadow: "0 10px 18px -10px rgba(215,38,61,.68), inset 0 1px 0 rgba(255,255,255,.28)",
    },
    noorResultsTitle: { color: COLORS.ink, fontSize: 15, fontWeight: 800 },
    noorResultsSub: { marginTop: 2, color: COLORS.muted, fontSize: 12.5 },
    noorResultsList: { display: "flex", flexDirection: "column", gap: 10 },
    noorDecisionRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
        padding: "12px 14px",
        borderRadius: 14,
        background: "#fff",
        border: `1px solid ${COLORS.line}`,
        boxShadow: "0 8px 20px -18px rgba(0,0,0,.28)",
    },
    noorDecisionInfo: { display: "flex", alignItems: "center", gap: 12, minWidth: 0 },
    noorDecisionBadge: { width: 32, height: 32, borderRadius: 12, display: "grid", placeItems: "center", flexShrink: 0 },
    noorDecisionBadgeOk: { color: "#047857", background: "rgba(16,185,129,.12)" },
    noorDecisionBadgeKo: { color: COLORS.red, background: "rgba(215,38,61,.1)" },
    noorDecisionTitle: { color: COLORS.ink, fontSize: 13.5, fontWeight: 800 },
    noorDecisionMotif: { marginTop: 2, color: COLORS.muted, fontSize: 12, lineHeight: 1.45 },
    noorDecisionActions: { display: "flex", gap: 8, flexShrink: 0 },
    noorCloseBtn: { marginTop: 12, background: "transparent", border: "none", color: COLORS.muted, fontSize: 13, fontWeight: 700, cursor: "pointer" },
    videoSection: {
        background: "rgba(255,255,255,0.85)", backdropFilter: "blur(14px)",
        border: `1px solid ${COLORS.line}`, borderRadius: 20, padding: 18,
        boxShadow: "0 14px 40px -24px rgba(0,0,0,.18)",
    },
    videoHead: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, marginBottom: 14 },
    carouselBtns: { display: "flex", gap: 8 },
    videoFrame: {
        minHeight: 330, borderRadius: 18, overflow: "hidden",
        background: `linear-gradient(135deg, ${COLORS.ink}, ${COLORS.redDeep})`,
        display: "grid", placeItems: "center", border: `1px solid ${COLORS.line}`,
    },
    video: { width: "100%", height: "100%", minHeight: 330, objectFit: "cover", display: "block" },
    videoPlaceholder: { color: "#fff", textAlign: "center", padding: 30 },
    videoPlay: {
        width: 72, height: 72, margin: "0 auto 18px", borderRadius: 20, display: "grid", placeItems: "center",
        background: "rgba(255,255,255,.16)", border: "1px solid rgba(255,255,255,.22)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.22)",
    },
    videoTitle: { fontSize: 22, fontWeight: 800 },
    videoCaption: { marginTop: 8, fontSize: 13, color: "rgba(255,255,255,.72)" },
    videoDots: { display: "flex", justifyContent: "center", gap: 8, marginTop: 14 },
    videoDot: { width: 9, height: 9, borderRadius: 99, border: "none", background: "rgba(0,0,0,.16)", cursor: "pointer", transition: "all .25s" },
    videoDotActive: { width: 28, background: COLORS.red },

    /* 3D BUTTONS */
    btn3d: {
        padding: "11px 18px", borderRadius: 14, border: "none", cursor: "pointer",
        fontSize: 13, fontWeight: 600, color: COLORS.ink,
        background: "linear-gradient(180deg, #fff, #F2EBDE)",
        boxShadow: "0 6px 0 -2px rgba(0,0,0,.08), 0 10px 20px -10px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.9)",
    },
    btn3dPrimary: {
        color: "#fff",
        background: `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`,
        boxShadow: "0 8px 0 -3px rgba(158,20,36,.5), 0 14px 30px -10px rgba(215,38,61,.55), inset 0 1px 0 rgba(255,255,255,.25), inset 0 -3px 0 rgba(0,0,0,.18)",
    },

    /* STATS */
    statsAndPending: { marginTop: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16, alignItems: "start" },
    statsPanel: { minWidth: 0 },
    pendingAside: { minWidth: 0 },
    noorCardAction: { display: "flex", justifyContent: "flex-end", margin: "-2px 0 14px", perspective: 900 },
    noorFloatBtn: {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        minHeight: 46,
        padding: "0 18px 0 13px",
        border: "1px solid rgba(255,255,255,.32)",
        borderRadius: 16,
        color: "#fff",
        fontSize: 13,
        fontWeight: 800,
        letterSpacing: 0,
        cursor: "pointer",
        background: `linear-gradient(145deg, #ff5166 0%, ${COLORS.red} 46%, ${COLORS.redDeep} 100%)`,
        boxShadow: "0 9px 0 -4px rgba(92,10,22,.7), 0 18px 34px -16px rgba(215,38,61,.6), inset 0 1px 0 rgba(255,255,255,.42), inset 0 -4px 0 rgba(0,0,0,.2)",
        transition: "transform .22s cubic-bezier(.2,.7,.2,1), box-shadow .22s, filter .22s",
        overflow: "visible",
        whiteSpace: "nowrap",
    },
    noorFloatIcon: {
        width: 30,
        height: 30,
        borderRadius: 12,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        color: COLORS.redDeep,
        background: "linear-gradient(180deg, #fff, #F7E5E8)",
        boxShadow: "0 7px 13px -7px rgba(92,10,22,.65), inset 0 1px 0 rgba(255,255,255,.9), inset 0 -2px 0 rgba(158,20,36,.16)",
    },
    noorFloatBtnLoading: {
        cursor: "not-allowed",
        filter: "saturate(.75)",
        background: "linear-gradient(145deg, #B8BDC7 0%, #8F96A3 52%, #6B7280 100%)",
        boxShadow: "0 7px 0 -4px rgba(55,65,81,.75), 0 16px 30px -18px rgba(55,65,81,.55), inset 0 1px 0 rgba(255,255,255,.32), inset 0 -4px 0 rgba(0,0,0,.17)",
    },
    statGrid: { display: "grid", gridTemplateColumns: "repeat(2, minmax(170px, 1fr))", gap: 12, perspective: 1000 },
    stat: {
        background: "rgba(255,255,255,0.85)", backdropFilter: "blur(14px)",
        border: `1px solid ${COLORS.line}`, borderRadius: 16, padding: 12,
        boxShadow: "0 14px 40px -24px rgba(0,0,0,.18)", transformStyle: "preserve-3d",
    },
    statHead: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    statIcon: { width: 32, height: 32, borderRadius: 10, display: "grid", placeItems: "center", boxShadow: "inset 0 -2px 0 rgba(0,0,0,.18), 0 8px 16px -6px rgba(0,0,0,.25)" },
    delta: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 700, padding: "3px 7px", borderRadius: 99 },
    statValue: { fontSize: 22, fontWeight: 800, marginTop: 10, color: COLORS.ink },
    statLabel: { fontSize: 11.5, color: COLORS.muted, marginTop: 1 },
    statSpark: { width: "100%", height: 32, marginTop: 6 },
    progress: { marginTop: 8, height: 5, borderRadius: 99, background: "rgba(0,0,0,.06)", overflow: "hidden" },
    progressBar: { height: "100%", borderRadius: 99, transition: "width 1s ease" },
    emptyState: { padding: 34, textAlign: "center", color: COLORS.muted },
    pendingTableWrap: { overflowX: "auto", maxHeight: 560, paddingBottom: 2 },

    /* CHARTS GRID */
    chartsGrid: { marginTop: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 },
    card: {
        background: "#fff",
        backdropFilter: "blur(14px)",
        border: "1px solid rgba(188,55,46,.10)",
        borderRadius: 8,
        padding: 18,
        boxShadow: "0 14px 40px -28px rgba(0,0,0,.18)",
    },
    cardHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
    cardTitle: { fontSize: 16, fontWeight: 600, color: COLORS.ink, letterSpacing: 0 },
    cardSub: { fontSize: 12, color: COLORS.muted, marginTop: 3, fontWeight: 400 },
    cardMore: {
        display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 10,
        border: `1px solid ${COLORS.line}`, background: "#fff", cursor: "pointer", fontSize: 11.5, color: COLORS.ink, fontWeight: 600,
    },

    /* LEADERBOARDS */
    leadGrid: { marginTop: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginBottom: 22 },
    leadRow: { display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12 },
    rank: { width: 30, height: 30, borderRadius: 10, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 },

    /* TABLE */
    table: { width: "100%", borderCollapse: "separate", borderSpacing: "0 7px", fontSize: 13 },
    th: { textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 10.5, textTransform: "uppercase", letterSpacing: 0.5 },
    tr: { background: "#fff", boxShadow: "0 1px 0 rgba(0,0,0,.03)", transition: "transform .22s ease, box-shadow .22s ease, background .22s ease" },
    td: { padding: "12px", borderTop: "1px solid rgba(188,55,46,.09)", borderBottom: "1px solid rgba(188,55,46,.09)", fontWeight: 500 },
    avatarSmall: {
        width: 30, height: 30, borderRadius: 99, fontSize: 11, color: "#fff", fontWeight: 700,
        display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${COLORS.red}, ${COLORS.black})`,
    },
    tag: { fontSize: 11, padding: "3px 8px", borderRadius: 99, background: "rgba(0,0,0,.06)", color: COLORS.ink, fontWeight: 600 },
    pending: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, padding: "4px 10px", borderRadius: 99, background: "rgba(215,38,61,.08)", color: COLORS.red, fontWeight: 600 },
    actOk: {
        display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 10, border: "none", cursor: "pointer",
        background: `linear-gradient(180deg, ${COLORS.red}, ${COLORS.redDeep})`, color: "#fff", fontSize: 12, fontWeight: 600,
        boxShadow: "0 6px 14px -6px rgba(215,38,61,.55), inset 0 -2px 0 rgba(0,0,0,.18)",
    },
    actKo: {
        display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 10, cursor: "pointer",
        background: "#fff", color: COLORS.ink, fontSize: 12, fontWeight: 600, border: `1px solid ${COLORS.line}`,
        boxShadow: "0 4px 10px -4px rgba(0,0,0,.15)",
    },

    footer: { marginTop: 28, textAlign: "center", color: COLORS.muted, fontSize: 12, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 },
};
