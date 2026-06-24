/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Camera, CheckCircle2, ChevronLeft, ChevronRight, Clock,
  LayoutDashboard, LogOut, MapPin, Package, RefreshCcw, Save,
  ShieldCheck, Truck, User, X, XCircle
} from "lucide-react";
import api from "../api/axios";
import { clearAuthToken, decodeJwtPayload } from "../api/authToken";
import AppFooter from "../components/AppFooter";

const C = {
  red: "#BC372E",
  redDeep: "#A32A22",
  beige: "#F5EDE0",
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

const NAV = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "collectes", label: "Collectes disponibles", icon: Truck },
  { id: "carte", label: "Carte interactive", icon: MapPin },
  { id: "notifications", label: "Offres acceptées", icon: Bell, isolated: true },
  { id: "profil", label: "Mon Profil", icon: User },
];

const decodeToken = () => {
  return decodeJwtPayload() || {};
};

const initialForm = {
  nom: "",
  prenom: "",
  telephone: "",
  adresse: "",
  ville: "",
};

const initialOfferForm = {
  prixLivraison: "",
  livraisonGratuite: false,
  dureeEstimee: "",
  disponibilite: "",
  commentaire: "",
};

const getUserId = (profile) => profile?.idUtilisateur || profile?.id || decodeToken()?.idUtilisateur || decodeToken()?.id;
const fullName = (profile) => [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || "Livreur";
const collectionId = (c) => c.idCollecte || c.id || "-";
const linesOfAide = (a) => a.lignes || [];
const donationId = (c) => c.idDon || c.don?.idDon || "-";
const donationType = (c) => c.typeAliment || c.don?.typeAliment || "Don alimentaire";
const quantity = (c) => c.quantitePrevue || c.quantite || c.don?.quantite || "-";
const unit = (c) => c.unite || c.don?.unite || "";
const location = (c) => c.localisation || c.don?.localisation || "Non precisee";
const statusOf = (c) => c.statutCollecte || c.statut || "EN_ATTENTE";
const isPending = (status) => ["EN_ATTENTE", "Planifiee", "Planifiée", "En_cours_de_livraison"].includes(status);
const isDelivered = (status) => ["LIVREE", "Complétée", "Completee", "Livree"].includes(status);
const defaultPosition = { lat: 33.5731, lng: -7.5898 };
const toRad = (value) => (value * Math.PI) / 180;
const distanceKm = (from, to) => {
  if (!from || !to || !Number.isFinite(to.lat) || !Number.isFinite(to.lng)) return null;
  const earth = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return earth * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
const estimatedPoint = (seed, center = defaultPosition, radius = 0.06) => {
  const text = String(seed || "food-bridge");
  const hash = [...text].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const angle = (hash % 360) * (Math.PI / 180);
  const dist = radius * (0.35 + (hash % 60) / 100);
  return { lat: center.lat + Math.sin(angle) * dist, lng: center.lng + Math.cos(angle) * dist };
};

export default function LivreurDashboard() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [collectes, setCollectes] = useState([]);
  const [collectesDisponibles, setCollectesDisponibles] = useState([]);
  const [aidesDisponibles, setAidesDisponibles] = useState([]);
  const [offresLivreur, setOffresLivreur] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [ancienMotDePasse, setAncienMotDePasse] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [offerForm, setOfferForm] = useState(initialOfferForm);
  const [offerSubmitting, setOfferSubmitting] = useState(false);
  const [driverPosition, setDriverPosition] = useState(null);
  const [geoMessage, setGeoMessage] = useState("Position non activee");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const me = await api.get("/utilisateur/me");
      const currentProfile = me.data;
      const idLivreur = getUserId(currentProfile);
      setProfile(currentProfile);
      setForm({
        nom: currentProfile.nom || "",
        prenom: currentProfile.prenom || "",
        telephone: currentProfile.telephone || "",
        adresse: currentProfile.adresse || "",
        ville: currentProfile.ville || "",
      });

      if (!idLivreur) throw new Error("Identifiant livreur introuvable");
      const [mesCollectesRes, disponiblesRes, aidesRes, offresRes] = await Promise.allSettled([
        api.get(`/collecte/mes-collectes/${idLivreur}`),
        api.get("/collecte/en-recherche-livreur"),
        api.get("/aides/disponibles-livreur"),
        api.get("/offre-livraison/mes-offres"),
      ]);
      setCollectes(mesCollectesRes.status === "fulfilled" && Array.isArray(mesCollectesRes.value.data) ? mesCollectesRes.value.data : []);
      setCollectesDisponibles(disponiblesRes.status === "fulfilled" && Array.isArray(disponiblesRes.value.data) ? disponiblesRes.value.data : []);
      setAidesDisponibles(aidesRes.status === "fulfilled" && Array.isArray(aidesRes.value.data) ? aidesRes.value.data : []);
      setOffresLivreur(offresRes.status === "fulfilled" && Array.isArray(offresRes.value.data) ? offresRes.value.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || err.message || "Impossible de charger le tableau de bord livreur");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const id = "fb-livreur-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Poppins:wght@300;400;500;600;700;800;900&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setDriverPosition(defaultPosition);
      setGeoMessage("Geolocalisation indisponible, position estimee");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setDriverPosition({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGeoMessage("Position actuelle activee");
      },
      () => {
        setDriverPosition(defaultPosition);
        setGeoMessage("Position refusee, point estime utilise");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  const stats = useMemo(() => {
    const total = collectes.length;
    const pending = collectes.filter((c) => isPending(statusOf(c))).length;
    const delivered = collectes.filter((c) => isDelivered(statusOf(c))).length;
    return { total, pending, delivered, available: collectesDisponibles.length + aidesDisponibles.length };
  }, [collectes, collectesDisponibles, aidesDisponibles]);

  const offresAcceptees = useMemo(
    () => offresLivreur.filter((offre) => offre.statutOffreLivraison === "ACCEPTEE"),
    [offresLivreur]
  );

  const confirmDelivery = async (idCollecte) => {
    try {
      setMessage("");
      await api.put(`/collecte/${idCollecte}/livrer`);
      setCollectes((prev) =>
        prev.map((c) =>
          collectionId(c) === idCollecte
            ? { ...c, statutCollecte: "LIVREE", statut: "LIVREE" }
            : c
        )
      );
      setMessage("Livraison confirmee avec succes");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible de confirmer la livraison");
    }
  };

  const lancerLivraison = async (offre) => {
    try {
      setError("");
      if (offre.aide) {
        await api.put(`/aides/${offre.aide}/demarrer`);
      } else {
        await api.put(`/collecte/${getUserId(profile)}/demarrer_collecte/${offre.collecte}`);
      }
      setOffresLivreur((prev) =>
        prev.map((item) =>
          item.idOffreLivraison === offre.idOffreLivraison
            ? { ...item, ...(offre.aide ? { statutAide: "EN_LIVRAISON" } : { statutCollecte: "En_cours_de_livraison" }) }
            : item
        )
      );
      setMessage("Livraison lancée");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible de lancer la livraison");
    }
  };

  const finaliserCollecte = async (offre) => {
    try {
      setError("");
      if (offre.aide) {
        await api.put(`/aides/${offre.aide}/finaliser`);
      } else {
        await api.put(`/collecte/${offre.collecte}/livrer`);
      }
      setOffresLivreur((prev) =>
        prev.map((item) =>
          item.idOffreLivraison === offre.idOffreLivraison
            ? { ...item, statutCollecte: "Complétée" }
            : item
        )
      );
      setMessage("Collecte finalisée, prête pour validation sanitaire et stock");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible de finaliser la collecte");
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const body = { ...form };
      if (nouveauMotDePasse) {
        body.ancienMotDePasse = ancienMotDePasse;
        body.nouveauMotDePasse = nouveauMotDePasse;
      }
      await api.put("/utilisateur/me", body);
      setProfile((prev) => ({ ...prev, ...form }));
      setAncienMotDePasse("");
      setNouveauMotDePasse("");
      setMessage("Profil mis a jour avec succes");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Erreur lors de la mise a jour du profil");
    } finally {
      setSaving(false);
    }
  };

  const openOfferModal = (collecte) => {
    setSelectedCollecte(collecte);
    setOfferForm(initialOfferForm);
    setError("");
    setMessage("");
  };

  const closeOfferModal = () => {
    if (offerSubmitting) return;
    setSelectedCollecte(null);
    setOfferForm(initialOfferForm);
  };

  const submitOffer = async (event) => {
    event.preventDefault();
    if (!selectedCollecte) return;

    try {
      setOfferSubmitting(true);
      setError("");
      const isAide = selectedCollecte.kind === "aide";
      await api.post("/offre-livraison", {
        ...(isAide ? { idAide: selectedCollecte.idAide } : { idCollecte: collectionId(selectedCollecte) }),
        prixLivraison: offerForm.livraisonGratuite ? 0 : Number(offerForm.prixLivraison),
        dureeEstimee: Number(offerForm.dureeEstimee),
        disponibilite: offerForm.disponibilite,
        commentaire: offerForm.livraisonGratuite
          ? [offerForm.commentaire, "Livraison gratuite comme acte humanitaire"].filter(Boolean).join(" - ")
          : offerForm.commentaire,
      });

      if (isAide) {
        setAidesDisponibles((prev) => prev.filter((a) => a.idAide !== selectedCollecte.idAide));
      } else {
        setCollectesDisponibles((prev) =>
          prev.filter((c) => collectionId(c) !== collectionId(selectedCollecte))
        );
      }
      setSelectedCollecte(null);
      setOfferForm(initialOfferForm);
      setMessage("✅ Offre envoyée");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible d'envoyer l'offre");
    } finally {
      setOfferSubmitting(false);
    }
  };

  const uploadPhoto = async (file) => {
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("photo", file);
      const res = await api.post("/utilisateur/upload-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile((prev) => ({ ...prev, photoProfile: res.data.photoProfile }));
      setMessage("Photo de profil mise a jour");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Upload photo refuse par le serveur");
    }
  };

  const logout = () => {
    clearAuthToken();
    navigate("/");
  };

  const sidebarW = collapsed ? 78 : 246;

  return (
    <div style={S.page}>
      <aside style={{ ...S.sidebar, width: sidebarW }}>
        <div style={S.brandLine}>
          <div style={S.brandText}>Food Bridge</div>
        </div>
        <nav style={S.nav}>
          {NAV.map(({ id, label, icon: Icon, isolated }) => (
            <button key={id} onClick={() => setActive(id)} style={{ ...S.navBtn, ...(isolated ? S.navBtnIsolated : {}), ...(active === id ? S.navBtnActive : {}), justifyContent: collapsed ? "center" : "flex-start" }} title={collapsed ? label : ""}>
              <Icon size={19} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && id === "notifications" && offresAcceptees.length > 0 && <span style={S.navBadge}>{offresAcceptees.length}</span>}
            </button>
          ))}
        </nav>
        <button style={S.collapseBtn} onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      <main style={{ ...S.main, marginLeft: sidebarW }}>
        <header style={S.topbar}>
          <div>
            <div style={S.kicker}>Espace livreur</div>
            <h1 style={S.title}>Bonjour {fullName(profile)}</h1>
          </div>
          <div style={S.topActions}>
            <span style={statusPill(profile?.statut || profile?.statutUtilisateur)}>
              <ShieldCheck size={14} /> {profile?.statut || "Actif"}
            </span>
            <button style={S.iconBtn} title="Notifications"><Bell size={18} /></button>
            <button style={S.logoutBtn} onClick={logout}><LogOut size={16} /> Deconnexion</button>
          </div>
        </header>

        {(message || error) && (
          <div style={{ ...S.alert, ...(error ? S.alertError : S.alertOk) }}>
            {error ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{error || message}</span>
            <button style={S.alertClose} onClick={() => { setError(""); setMessage(""); }}>x</button>
          </div>
        )}

        {loading ? (
          <StateBox label="Chargement du tableau de bord livreur..." />
        ) : (
          <>
            {active === "dashboard" && <DashboardTab stats={stats} collectes={collectes} collectesDisponibles={collectesDisponibles} aidesDisponibles={aidesDisponibles} refresh={loadData} onOffer={openOfferModal} onMap={() => setActive("carte")} />}
            {active === "collectes" && <CollectesTab collectes={collectes} collectesDisponibles={collectesDisponibles} aidesDisponibles={aidesDisponibles} onConfirm={confirmDelivery} onOffer={openOfferModal} />}
            {active === "carte" && <MapTab collectesDisponibles={collectesDisponibles} aidesDisponibles={aidesDisponibles} offres={offresAcceptees} driverPosition={driverPosition || defaultPosition} geoMessage={geoMessage} onOffer={openOfferModal} />}
            {active === "notifications" && <NotificationsTab offres={offresAcceptees} onStart={lancerLivraison} onFinish={finaliserCollecte} />}
            {active === "profil" && (
              <ProfileTab
                profile={profile}
                form={form}
                setForm={setForm}
                ancienMotDePasse={ancienMotDePasse}
                setAncienMotDePasse={setAncienMotDePasse}
                nouveauMotDePasse={nouveauMotDePasse}
                setNouveauMotDePasse={setNouveauMotDePasse}
                saving={saving}
                onSave={saveProfile}
                onUpload={uploadPhoto}
              />
            )}
          </>
        )}
        <AppFooter style={{ margin: "24px -26px -26px", width: "calc(100% + 52px)" }} />
      </main>
      {selectedCollecte && (
        <OfferModal
          collecte={selectedCollecte}
          form={offerForm}
          setForm={setOfferForm}
          submitting={offerSubmitting}
          onClose={closeOfferModal}
          onSubmit={submitOffer}
        />
      )}
    </div>
  );
}

function DashboardTab({ stats, collectes, collectesDisponibles, aidesDisponibles, refresh, onOffer, onMap }) {
  const recent = collectes.slice(0, 6);
  return (
    <>
      <section style={S.driverHero}>
        <div style={S.heroCopy}>
          <span style={S.heroBadge}>Espace livreur</span>
          <h2 style={S.heroTitle}>Livraisons solidaires, trajets plus simples.</h2>
          <p style={S.heroText}>
            Visualisez les collectes disponibles, proposez vos offres et suivez vos missions acceptees depuis un espace plus clair.
          </p>
          <div style={S.heroActions}>
            <button style={S.whiteBtn} onClick={refresh}><RefreshCcw size={15} /> Actualiser</button>
            <button style={S.darkBtn} onClick={onMap}><MapPin size={15} /> Voir la carte</button>
          </div>
        </div>
        <div style={S.heroGlass}>
          <Truck size={28} />
          <strong style={S.heroMetric}>{stats.available}</strong>
          <span style={S.heroMetricLabel}>opportunites disponibles</span>
        </div>
      </section>
      <section style={S.statsGrid}>
        <StatCard icon={Package} label="Total collectes affectees" value={stats.total} color={C.red} />
        <StatCard icon={Clock} label="Collectes en attente" value={stats.pending} color={C.amber} />
        <StatCard icon={CheckCircle2} label="Collectes livrees" value={stats.delivered} color={C.green} />
        <StatCard icon={Truck} label="Collectes disponibles" value={stats.available} color={C.blue} />
      </section>
      <AvailableCollectesSection collectesDisponibles={collectesDisponibles} compact onOffer={onOffer} />
      <AvailableAidesSection aidesDisponibles={aidesDisponibles} compact onOffer={onOffer} />
      <section style={S.card}>
        <div style={S.cardHead}>
          <div>
            <h2 style={S.cardTitle}>Collectes recentes</h2>
            <p style={S.cardSub}>Suivi rapide des dernieres missions affectees.</p>
          </div>
          <button style={S.ghostBtn} onClick={refresh}><RefreshCcw size={15} /> Actualiser</button>
        </div>
        {recent.length === 0 ? <StateBox label="Aucune collecte affectee pour le moment." compact /> : (
          <div style={S.recentList}>
            {recent.map((c) => (
              <div key={collectionId(c)} style={S.recentRow}>
                <div style={S.rowIcon}><Truck size={18} /></div>
                <div>
                  <strong>Collecte #{collectionId(c)}</strong>
                  <div style={S.muted}>Don #{donationId(c)} - {donationType(c)} - {location(c)}</div>
                </div>
                <span style={statusPill(statusOf(c))}>{formatStatus(statusOf(c))}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function CollectesTab({ collectes, collectesDisponibles, aidesDisponibles, onConfirm, onOffer }) {
  return (
    <div style={S.stack}>
      <AvailableCollectesSection collectesDisponibles={collectesDisponibles} onOffer={onOffer} />
      <AvailableAidesSection aidesDisponibles={aidesDisponibles} onOffer={onOffer} />
      <section style={S.card}>
        <div style={S.cardHead}>
          <div>
            <h2 style={S.cardTitle}>Mes Collectes</h2>
            <p style={S.cardSub}>Confirme la livraison quand la collecte est remise a l'association.</p>
          </div>
        </div>
        {collectes.length === 0 ? <StateBox label="Aucune collecte affectee." compact /> : (
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["ID Don", "Type Aliment", "Quantite", "Unite", "Localisation", "Statut", "Action"].map((h) => <th key={h} style={S.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {collectes.map((c) => {
                  const id = collectionId(c);
                  const status = statusOf(c);
                  return (
                    <tr key={id} style={S.tr}>
                      <td style={S.td}>#{donationId(c)}</td>
                      <td style={S.td}>{donationType(c)}</td>
                      <td style={S.td}>{quantity(c)}</td>
                      <td style={S.td}>{unit(c)}</td>
                      <td style={S.td}><MapPin size={14} /> {location(c)}</td>
                      <td style={S.td}><span style={statusPill(status)}>{formatStatus(status)}</span></td>
                      <td style={S.td}>
                        {isPending(status) ? (
                          <button style={S.primaryBtn} onClick={() => onConfirm(id)}><CheckCircle2 size={15} /> Confirmer livraison</button>
                        ) : (
                          <span style={S.muted}>Aucune action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function AvailableCollectesSection({ collectesDisponibles, compact = false, onOffer }) {
  return (
    <section style={{ ...S.card, ...(compact ? { marginBottom: 16 } : {}) }}>
      <div style={S.cardHead}>
        <div>
          <h2 style={S.cardTitle}>Collectes en recherche de livreur</h2>
          <p style={S.cardSub}>Liste chargee depuis la base avec le statut En_cours_de_recherche_livreur.</p>
        </div>
        <span style={statusPill("En_cours_de_recherche_livreur")}>{collectesDisponibles.length} disponible(s)</span>
      </div>
      {collectesDisponibles.length === 0 ? <StateBox label="Aucune collecte avec le statut En_cours_de_recherche_livreur." compact /> : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {["ID Collecte", "ID Don", "Type Aliment", "Quantite", "Unite", "Localisation", "Statut", "Action"].map((h) => <th key={h} style={S.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {collectesDisponibles.map((c) => {
                const status = statusOf(c);
                return (
                  <tr key={collectionId(c)} style={S.tr}>
                    <td style={S.td}>#{collectionId(c)}</td>
                    <td style={S.td}>#{donationId(c)}</td>
                    <td style={S.td}>{donationType(c)}</td>
                    <td style={S.td}>{quantity(c)}</td>
                    <td style={S.td}>{unit(c)}</td>
                    <td style={S.td}><MapPin size={14} /> {location(c)}</td>
                    <td style={S.td}><span style={statusPill(status)}>{formatStatus(status)}</span></td>
                    <td style={S.td}>
                      <button style={S.primaryBtn} onClick={() => onOffer(c)}>
                        <Truck size={15} /> Proposer une offre
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function AvailableAidesSection({ aidesDisponibles, compact = false, onOffer }) {
  return (
    <section style={{ ...S.card, ...(compact ? { marginBottom: 16 } : {}) }}>
      <div style={S.cardHead}>
        <div>
          <h2 style={S.cardTitle}>Aides alimentaires disponibles</h2>
          <p style={S.cardSub}>Aides preparees par les associations en attente d'une offre livreur.</p>
        </div>
        <span style={statusPill("PREPAREE")}>{aidesDisponibles.length} disponible(s)</span>
      </div>
      {aidesDisponibles.length === 0 ? <StateBox label="Aucune aide alimentaire disponible." compact /> : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {["ID Aide", "Association", "Beneficiaire", "Produits", "Adresse", "Statut", "Action"].map((h) => <th key={h} style={S.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {aidesDisponibles.map((aide) => (
                <tr key={aide.idAide} style={S.tr}>
                  <td style={S.td}>#{aide.idAide}</td>
                  <td style={S.td}>{aide.nomAssociation || "-"}</td>
                  <td style={S.td}>{aide.nomBeneficiaire || "-"}</td>
                  <td style={S.td}>{linesOfAide(aide).length} produit(s)</td>
                  <td style={S.td}><MapPin size={14} /> {aide.adresseBeneficiaire || "Adresse non precisee"}</td>
                  <td style={S.td}><span style={statusPill(aide.statut)}>{formatStatus(aide.statut)}</span></td>
                  <td style={S.td}>
                    <button style={S.primaryBtn} onClick={() => onOffer({ ...aide, kind: "aide" })}>
                      <Truck size={15} /> Proposer une offre
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function MapTab({ collectesDisponibles, aidesDisponibles, offres, driverPosition, geoMessage, onOffer }) {
  const [selectedId, setSelectedId] = useState("");
  const [mapCenter, setMapCenter] = useState(driverPosition);
  const [mapZoom, setMapZoom] = useState(12);
  const [dragStart, setDragStart] = useState(null);

  useEffect(() => {
    setMapCenter(driverPosition);
  }, [driverPosition]);

  const points = useMemo(() => {
    const collectes = collectesDisponibles.map((collecte) => {
      const hasCoords = Number.isFinite(Number(collecte.latitude)) && Number.isFinite(Number(collecte.longitude));
      const point = hasCoords
        ? { lat: Number(collecte.latitude), lng: Number(collecte.longitude) }
        : estimatedPoint(`${collectionId(collecte)}-${location(collecte)}`, driverPosition);
      return {
        id: `collecte-${collectionId(collecte)}`,
        kind: "collecte",
        title: `Collecte #${collectionId(collecte)}`,
        subtitle: `${donationType(collecte)} - ${quantity(collecte)} ${unit(collecte)}`,
        address: location(collecte),
        original: collecte,
        point,
        estimated: !hasCoords,
        distance: distanceKm(driverPosition, point),
      };
    });

    const aides = aidesDisponibles.map((aide) => {
      const point = estimatedPoint(`aide-${aide.idAide}-${aide.adresseBeneficiaire}`, driverPosition, 0.08);
      return {
        id: `aide-${aide.idAide}`,
        kind: "aide",
        title: `Aide #${aide.idAide}`,
        subtitle: `${aide.nomAssociation || "Association"} - ${linesOfAide(aide).length} produit(s)`,
        address: aide.adresseBeneficiaire || "Adresse beneficiaire non precisee",
        original: { ...aide, kind: "aide" },
        point,
        estimated: true,
        distance: distanceKm(driverPosition, point),
      };
    });

    return [...collectes, ...aides].sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
  }, [collectesDisponibles, aidesDisponibles, driverPosition]);

  const acceptedStops = useMemo(() => offres
    .filter((offre) => ["Planifiée", "Planifiee", "PREPAREE", "En_cours_de_livraison", "EN_LIVRAISON"].includes(offre.statutCollecte || offre.statutAide))
    .map((offre) => {
      const point = estimatedPoint(`accepted-${offre.collecte || offre.aide}-${offre.localisation}`, driverPosition, 0.1);
      return {
        id: `accepted-${offre.collecte || offre.aide}`,
        title: offre.aide ? `Aide #${offre.aide}` : `Collecte #${offre.collecte}`,
        address: offre.localisation || "Destination non precisee",
        point,
        distance: distanceKm(driverPosition, point),
      };
    })
    .sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999)), [offres, driverPosition]);

  const selected = points.find((point) => point.id === selectedId) || points[0];
  const routeUrl = selected ? openStreetMapUrl(driverPosition, selected.point) : "https://www.openstreetmap.org";
  const searchUrl = selected ? openStreetMapSearchUrl(selected.address) : "https://www.openstreetmap.org";
  const totalRouteKm = acceptedStops.reduce((sum, stop) => sum + (stop.distance || 0), 0);
  const centerOnPoint = (point) => {
    setSelectedId(point.id);
    setMapCenter(point.point);
  };
  const updateZoom = (nextZoom) => setMapZoom(Math.max(5, Math.min(17, nextZoom)));
  const onMapMouseDown = (event) => {
    setDragStart({
      x: event.clientX,
      y: event.clientY,
      center: mapCenter,
    });
  };
  const onMapMouseMove = (event) => {
    if (!dragStart) return;
    const scale = 256 * 2 ** mapZoom;
    const centerPx = projectToWorldPixel(dragStart.center, mapZoom);
    const nextPx = {
      x: centerPx.x - (event.clientX - dragStart.x),
      y: centerPx.y - (event.clientY - dragStart.y),
    };
    setMapCenter(unprojectWorldPixel(nextPx, mapZoom, scale));
  };
  const stopDrag = () => setDragStart(null);

  return (
    <div style={S.mapLayout}>
      <section style={S.mapPanel}>
        <div style={S.cardHead}>
          <div>
            <h2 style={S.cardTitle}>Carte interactive</h2>
            <p style={S.cardSub}>Collectes et aides disponibles autour de votre position.</p>
          </div>
          <span style={statusPill("Actif")}><MapPin size={14} /> {geoMessage}</span>
        </div>

        <div
          style={{ ...S.mapCanvas, cursor: dragStart ? "grabbing" : "grab" }}
          onMouseDown={onMapMouseDown}
          onMouseMove={onMapMouseMove}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
          onWheel={(event) => {
            event.preventDefault();
            updateZoom(mapZoom + (event.deltaY < 0 ? 1 : -1));
          }}
        >
          <MapTiles center={mapCenter} zoom={mapZoom} />
          <button
            type="button"
            title="Votre position"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={() => setMapCenter(driverPosition)}
            style={{
              ...S.mapMarker,
              ...S.driverMarker,
              left: `calc(50% + ${markerPixelPosition(driverPosition, mapCenter, mapZoom).x}px)`,
              top: `calc(50% + ${markerPixelPosition(driverPosition, mapCenter, mapZoom).y}px)`,
            }}
          >
            <Truck size={17} />
          </button>
          {points.map((point, index) => {
            const pos = markerPixelPosition(point.point, mapCenter, mapZoom, index);
            const active = selected?.id === point.id;
            return (
              <button
                key={point.id}
                type="button"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={() => centerOnPoint(point)}
                title={point.title}
                style={{
                  ...S.mapMarker,
                  ...(point.kind === "aide" ? S.aideMarker : S.collecteMarker),
                  ...(active ? S.mapMarkerActive : {}),
                  left: `calc(50% + ${pos.x}px)`,
                  top: `calc(50% + ${pos.y}px)`,
                }}
              >
                {point.kind === "aide" ? <Package size={15} /> : <MapPin size={15} />}
              </button>
            );
          })}
          <div style={S.mapControls}>
            <button type="button" style={S.mapControlBtn} onClick={() => updateZoom(mapZoom + 1)}>+</button>
            <button type="button" style={S.mapControlBtn} onClick={() => updateZoom(mapZoom - 1)}>-</button>
            <button type="button" style={S.mapControlWide} onClick={() => setMapCenter(driverPosition)}>Livreur</button>
          </div>
          <div style={S.mapAttribution}>Relief reel OpenTopoMap / OpenStreetMap</div>
        </div>
      </section>

      <aside style={S.routePanel}>
        <div style={S.card}>
          <h3 style={S.sideTitle}>Collectes et aides en attente</h3>
          <p style={S.cardSub}>{points.length} point(s) disponible(s), tries par distance.</p>
          {points.length === 0 ? (
            <StateBox label="Aucune collecte ou aide en attente de livreur." compact />
          ) : (
            <div style={S.mapPointList}>
              {points.map((point) => {
                const activePoint = selected?.id === point.id;
                return (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => centerOnPoint(point)}
                    style={{ ...S.mapPointRow, ...(activePoint ? S.mapPointRowActive : {}) }}
                  >
                    <span style={{ ...S.pointKindDot, background: point.kind === "aide" ? C.blue : C.red }} />
                    <span>
                      <strong>{point.title}</strong>
                      <small>{point.subtitle}</small>
                    </span>
                    <b>{formatDistance(point.distance)}</b>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div style={S.card}>
          <h3 style={S.sideTitle}>Detail du point selectionne</h3>
          {selected ? (
            <div style={S.selectedStop}>
              <span style={statusPill(selected.kind === "aide" ? "PREPAREE" : "En_cours_de_recherche_livreur")}>{selected.kind === "aide" ? "Aide" : "Collecte"}</span>
              <strong>{selected.title}</strong>
              <span style={S.muted}>{selected.subtitle}</span>
              <span style={S.muted}><MapPin size={14} /> {selected.address}</span>
              <div style={S.distanceBox}>
                <span>Distance estimee</span>
                <strong>{formatDistance(selected.distance)}</strong>
              </div>
              {selected.estimated && <div style={S.mapHint}>Position approximative, basee sur l'adresse/ville.</div>}
              <div style={S.mapActions}>
                <button style={S.primaryBtn} onClick={() => onOffer(selected.original)}><Truck size={15} /> Proposer une offre</button>
                <button style={S.secondaryBtn} onClick={() => setMapCenter(selected.point)}>Localiser</button>
                <a style={S.secondaryLink} href={routeUrl} target="_blank" rel="noreferrer">Itineraire</a>
                <a style={S.secondaryLink} href={searchUrl} target="_blank" rel="noreferrer">Ouvrir adresse</a>
              </div>
            </div>
          ) : (
            <StateBox label="Aucun point disponible." compact />
          )}
        </div>

        <div style={S.card}>
          <h3 style={S.sideTitle}>Tournee optimisee du jour</h3>
          <p style={S.cardSub}>Ordre propose selon la distance la plus proche depuis votre position.</p>
          {acceptedStops.length === 0 ? (
            <StateBox label="Aucune livraison acceptee a optimiser." compact />
          ) : (
            <div style={S.optimizedList}>
              {acceptedStops.map((stop, index) => (
                <button key={stop.id} type="button" onClick={() => setMapCenter(stop.point)} style={S.optimizedRow}>
                  <span style={S.stepBadge}>{index + 1}</span>
                  <span>
                    <strong>{stop.title}</strong>
                    <small>{stop.address}</small>
                  </span>
                  <b>{formatDistance(stop.distance)}</b>
                </button>
              ))}
              <div style={S.totalRoute}>Distance totale estimee : <strong>{formatDistance(totalRouteKm)}</strong></div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function MapTiles({ center, zoom }) {
  const centerPx = projectToWorldPixel(center, zoom);
  const centerTileX = Math.floor(centerPx.x / 256);
  const centerTileY = Math.floor(centerPx.y / 256);
  const tiles = [];

  for (let x = centerTileX - 3; x <= centerTileX + 3; x += 1) {
    for (let y = centerTileY - 3; y <= centerTileY + 3; y += 1) {
      tiles.push({ x, y });
    }
  }

  return (
    <div style={S.tileLayer}>
      {tiles.map((tile) => {
        const left = tile.x * 256 - centerPx.x;
        const top = tile.y * 256 - centerPx.y;
        return (
          <img
            key={`${tile.x}-${tile.y}`}
            src={`https://a.tile.opentopomap.org/${zoom}/${tile.x}/${tile.y}.png`}
            alt=""
            draggable={false}
            style={{
              ...S.mapTile,
              left: `calc(50% + ${left}px)`,
              top: `calc(50% + ${top}px)`,
            }}
          />
        );
      })}
    </div>
  );
}

function NotificationsTab({ offres, onStart, onFinish }) {
  return (
    <section style={S.card}>
      <div style={S.cardHead}>
        <div>
          <h2 style={S.cardTitle}>Offres acceptées</h2>
          <p style={S.cardSub}>Notifications plateforme des offres validées par les associations.</p>
        </div>
        <span style={statusPill("ACCEPTEE")}>{offres.length} acceptée(s)</span>
      </div>

      {offres.length === 0 ? (
        <StateBox label="Aucune offre acceptée pour le moment." compact />
      ) : (
        <div style={S.offerList}>
          {offres.map((offre) => {
            const planned = offre.statutCollecte === "Planifiée" || offre.statutCollecte === "Planifiee";
            const isAide = Boolean(offre.aide);
            const running = offre.statutCollecte === "En_cours_de_livraison";
            const currentStatus = isAide ? offre.statutAide : offre.statutCollecte;
            const completed = offre.statutCollecte === "Complétée" || offre.statutCollecte === "Completee";

            return (
              <div key={offre.idOffreLivraison} style={S.offerCard}>
                <div style={S.offerIcon}><Bell size={20} /></div>
                <div style={S.offerBody}>
                  <div style={S.offerTitle}>Offre acceptée · Collecte #{offre.collecte}</div>
                  <div style={S.offerMeta}>
                    {offre.typeAliment || "Don alimentaire"} · {offre.quantitePrevue || "-"} {offre.unite || ""} · {offre.localisation || "Localisation non précisée"}
                  </div>
                  <div style={S.offerMeta}>
                    Prix: {offre.prixLivraison === 0 ? "Gratuit / acte humanitaire" : `${offre.prixLivraison} €`}
                    {offre.dureeEstimee ? ` · Durée: ${offre.dureeEstimee} min` : ""}
                  </div>
                </div>
                <div style={S.offerActions}>
                  <span style={statusPill(currentStatus)}>{formatStatus(currentStatus)}</span>
                  {((!isAide && planned) || (isAide && currentStatus === "PREPAREE")) && (
                    <button style={S.primaryBtn} onClick={() => onStart(offre)}>
                      <Truck size={15} /> Lancer livraison
                    </button>
                  )}
                  {((!isAide && running) || (isAide && currentStatus === "EN_LIVRAISON")) && (
                    <button style={S.primaryBtn} onClick={() => onFinish(offre)}>
                      <CheckCircle2 size={15} /> {isAide ? "Finaliser aide" : "Finaliser collecte"}
                    </button>
                  )}
                  {completed && <span style={S.muted}>Prête pour intégration stock</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function OfferModal({ collecte, form, setForm, submitting, onClose, onSubmit }) {
  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div style={S.modalBackdrop} onClick={onClose}>
      <form style={S.modal} onSubmit={onSubmit} onClick={(e) => e.stopPropagation()}>
        <div style={S.modalHead}>
          <div>
            <h2 style={S.modalTitle}>Proposer une offre</h2>
            <p style={S.modalSub}>
              Collecte #{collectionId(collecte)} · Don #{donationId(collecte)} · {donationType(collecte)}
            </p>
          </div>
          <button type="button" style={S.iconBtn} onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <div style={S.modalGrid}>
          <label style={S.field}>
            <span>Prix livraison (€)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              required={!form.livraisonGratuite}
              disabled={form.livraisonGratuite}
              value={form.prixLivraison}
              onChange={(e) => update("prixLivraison", e.target.value)}
              style={{ ...S.input, ...(form.livraisonGratuite ? S.inputDisabled : {}) }}
            />
          </label>
          <label style={S.checkRow}>
            <input
              type="checkbox"
              checked={form.livraisonGratuite}
              onChange={(e) => setForm((prev) => ({
                ...prev,
                livraisonGratuite: e.target.checked,
                prixLivraison: e.target.checked ? "0" : "",
              }))}
              style={S.checkbox}
            />
            <span>
              Livraison gratuite
              <small style={S.checkHint}>Acte humanitaire sans frais</small>
            </span>
          </label>
          <label style={S.field}>
            <span>Duree estimee (minutes)</span>
            <input
              type="number"
              min="1"
              required
              value={form.dureeEstimee}
              onChange={(e) => update("dureeEstimee", e.target.value)}
              style={S.input}
            />
          </label>
          <label style={{ ...S.field, gridColumn: "1 / -1" }}>
            <span>Disponibilite</span>
            <input
              type="datetime-local"
              required
              value={form.disponibilite}
              onChange={(e) => update("disponibilite", e.target.value)}
              style={S.input}
            />
          </label>
          <label style={{ ...S.field, gridColumn: "1 / -1" }}>
            <span>Commentaire</span>
            <textarea
              value={form.commentaire}
              onChange={(e) => update("commentaire", e.target.value)}
              placeholder="Optionnel"
              style={S.textarea}
            />
          </label>
        </div>

        <div style={S.modalActions}>
          <button type="button" style={S.secondaryBtn} onClick={onClose} disabled={submitting}>Annuler</button>
          <button type="submit" style={S.primaryBtn} disabled={submitting}>
            <CheckCircle2 size={15} /> {submitting ? "Envoi..." : "Envoyer l'offre"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ProfileTab({ profile, form, setForm, ancienMotDePasse, setAncienMotDePasse, nouveauMotDePasse, setNouveauMotDePasse, saving, onSave, onUpload }) {
  const photo = profile?.photoProfile?.startsWith("http") ? profile.photoProfile : profile?.photoProfile ? `http://localhost:8085${profile.photoProfile}` : "";
  return (
    <section style={S.profileGrid}>
      <div style={S.card}>
        <div style={S.avatarLarge}>{photo ? <img src={photo} alt="Profil" style={S.avatarImg} /> : initials(profile)}</div>
        <h2 style={{ ...S.cardTitle, textAlign: "center" }}>{fullName(profile)}</h2>
        <p style={{ ...S.cardSub, textAlign: "center" }}>{profile?.email || "Email non renseigne"}</p>
        <label style={S.uploadBox}>
          <Camera size={17} /> Upload photo profil
          <input type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0])} />
        </label>
        <InfoGrid profile={profile} />
      </div>
      <div style={S.card}>
        <h2 style={S.cardTitle}>Modifier le profil</h2>
        <p style={S.cardSub}>Mets a jour tes informations personnelles et ton mot de passe.</p>
        <FormGrid form={form} setForm={setForm} />
        <div style={S.passwordBox}>
          <Input label="Ancien mot de passe" type="password" value={ancienMotDePasse} onChange={setAncienMotDePasse} />
          <Input label="Nouveau mot de passe" type="password" value={nouveauMotDePasse} onChange={setNouveauMotDePasse} />
        </div>
        <button style={S.primaryWide} onClick={onSave} disabled={saving}><Save size={16} /> {saving ? "Enregistrement..." : "Enregistrer les modifications"}</button>
      </div>
    </section>
  );
}

function FormGrid({ form, setForm }) {
  return (
    <div style={S.formGrid}>
      {["nom", "prenom", "telephone", "adresse", "ville"].map((field) => (
        <Input key={field} label={field} value={form[field] || ""} onChange={(value) => setForm((p) => ({ ...p, [field]: value }))} />
      ))}
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <label style={S.field}>
      <span>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={S.input} />
    </label>
  );
}

function InfoGrid({ profile }) {
  const rows = [
    ["Telephone", profile?.telephone],
    ["Adresse", profile?.adresse],
    ["Ville", profile?.ville],
    ["Statut", profile?.statut],
  ];
  return <div style={S.infoGrid}>{rows.map(([k, v]) => <div key={k} style={S.infoCell}><span>{k}</span><strong>{v || "-"}</strong></div>)}</div>;
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={S.statCard}>
      <div style={{ ...S.statIcon, background: color }}><Icon size={20} /></div>
      <div style={S.statValue}>{value}</div>
      <div style={S.statLabel}>{label}</div>
    </div>
  );
}

function StateBox({ label, compact }) {
  return <div style={{ ...S.stateBox, ...(compact ? { minHeight: 120 } : {}) }}>{label}</div>;
}

function initials(profile) {
  return `${profile?.prenom?.[0] || ""}${profile?.nom?.[0] || ""}` || "LV";
}

function formatStatus(status) {
  if (status === "En_cours_de_recherche_livreur") return "Recherche livreur";
  if (isDelivered(status)) return "Livree";
  if (isPending(status)) return "En attente";
  return status || "-";
}

function formatDistance(value) {
  if (!Number.isFinite(value)) return "Distance inconnue";
  if (value < 1) return `${Math.max(50, Math.round(value * 1000))} m`;
  return `${value.toFixed(value < 10 ? 1 : 0)} km`;
}

function projectToWorldPixel(point, zoom) {
  const sinLat = Math.sin(toRad(Math.max(Math.min(point.lat, 85.05112878), -85.05112878)));
  const scale = 256 * 2 ** zoom;
  return {
    x: ((point.lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale,
  };
}

function unprojectWorldPixel(pixel, zoom, scale = 256 * 2 ** zoom) {
  const lng = (pixel.x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * pixel.y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

function markerPixelPosition(point, center, zoom, index = 0) {
  const pointPx = projectToWorldPixel(point, zoom);
  const centerPx = projectToWorldPixel(center, zoom);
  const fallbackAngle = ((index * 73) % 360) * (Math.PI / 180);
  const rawX = pointPx.x - centerPx.x;
  const rawY = pointPx.y - centerPx.y;
  const x = Number.isFinite(rawX) ? rawX : Math.cos(fallbackAngle) * 120;
  const y = Number.isFinite(rawY) ? rawY : Math.sin(fallbackAngle) * 90;
  return {
    x: Math.max(-420, Math.min(420, x)),
    y: Math.max(-250, Math.min(250, y)),
  };
}

function openStreetMapUrl(from, to) {
  if (!from || !to) return "https://www.openstreetmap.org";
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${from.lat}%2C${from.lng}%3B${to.lat}%2C${to.lng}`;
}

function openStreetMapSearchUrl(address) {
  if (!address) return "https://www.openstreetmap.org";
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`;
}

function statusPill(status) {
  const delivered = isDelivered(status);
  const pending = isPending(status) || status === "Actif";
  const bg = delivered ? "rgba(62,142,90,.12)" : pending ? "rgba(216,155,42,.14)" : "rgba(59,111,179,.12)";
  const color = delivered ? C.green : pending ? C.amber : C.blue;
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 10px",
    borderRadius: 999,
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 700,
    border: `1px solid ${color}22`,
    whiteSpace: "nowrap",
  };
}

const S = {
  page: {
    minHeight: "100vh",
    background: `radial-gradient(900px 440px at -12% -8%, rgba(188,55,46,.16), transparent 58%),
                 radial-gradient(820px 420px at 110% 5%, rgba(232,218,194,.85), transparent 55%),
                 linear-gradient(135deg, ${C.cream}, ${C.beige})`,
    color: C.ink,
    fontFamily: "'Poppins', Inter, system-ui, sans-serif",
  },
  sidebar: { position: "fixed", inset: "0 auto 0 0", background: "rgba(255,255,255,.78)", borderRight: `1px solid ${C.line}`, padding: 18, boxSizing: "border-box", transition: "width .25s", zIndex: 5, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", boxShadow: "18px 0 42px -38px rgba(14,14,16,.55)" },
  brandLine: { display: "flex", alignItems: "center", height: 52, overflow: "hidden" },
  brandText: { fontFamily: "'Mrs Saint Delafield', cursive", fontSize: 40, color: "#bc372e", lineHeight: 1, whiteSpace: "nowrap" },
  nav: { display: "flex", flexDirection: "column", gap: 8, marginTop: 24 },
  navBtn: { border: "none", background: "transparent", display: "flex", alignItems: "center", gap: 11, minHeight: 43, borderRadius: 15, padding: "0 12px", color: C.muted, cursor: "pointer", fontWeight: 700, transition: "transform .2s ease, background .2s ease, color .2s ease" },
  navBtnIsolated: { marginTop: 14, paddingTop: 10, borderTop: `1px solid ${C.line}` },
  navBtnActive: { background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, boxShadow: "0 16px 30px -18px rgba(188,55,46,.85)" },
  navBadge: { marginLeft: "auto", minWidth: 22, height: 22, borderRadius: 999, display: "grid", placeItems: "center", background: C.white, color: C.red, fontSize: 11, fontWeight: 900 },
  collapseBtn: { position: "absolute", bottom: 18, right: 18, width: 38, height: 38, borderRadius: 13, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.9)", cursor: "pointer", boxShadow: "0 12px 26px -20px rgba(0,0,0,.35)" },
  main: { padding: 26, transition: "margin-left .25s", minHeight: "100vh", boxSizing: "border-box" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, marginBottom: 18, padding: "14px 16px", borderRadius: 22, background: "rgba(255,255,255,.62)", border: `1px solid ${C.line}`, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", boxShadow: "0 18px 44px -34px rgba(0,0,0,.28)" },
  kicker: { color: C.red, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 },
  title: { margin: "4px 0 0", fontSize: 28, lineHeight: 1.1, fontWeight: 800, letterSpacing: 0 },
  topActions: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  iconBtn: { width: 40, height: 40, borderRadius: 14, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.86)", display: "grid", placeItems: "center", cursor: "pointer", boxShadow: "0 10px 24px -18px rgba(0,0,0,.28)" },
  logoutBtn: { border: "none", borderRadius: 14, background: C.black, color: C.white, padding: "11px 14px", display: "inline-flex", gap: 8, alignItems: "center", cursor: "pointer", fontWeight: 800, boxShadow: "0 14px 28px -20px rgba(0,0,0,.5)" },
  alert: { display: "flex", alignItems: "center", gap: 10, padding: 13, borderRadius: 14, marginBottom: 16, fontWeight: 700 },
  alertOk: { background: "rgba(62,142,90,.12)", color: C.green },
  alertError: { background: "rgba(200,49,43,.12)", color: C.red },
  alertClose: { marginLeft: "auto", border: "none", background: "transparent", cursor: "pointer", color: "inherit", fontWeight: 900 },
  driverHero: { position: "relative", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 260px", gap: 18, alignItems: "stretch", padding: 24, marginBottom: 16, borderRadius: 26, overflow: "hidden", background: `linear-gradient(135deg, ${C.redDeep}, ${C.red})`, color: C.white, boxShadow: "0 28px 58px -34px rgba(188,55,46,.72)" },
  heroCopy: { position: "relative", zIndex: 1 },
  heroBadge: { display: "inline-flex", padding: "6px 10px", borderRadius: 999, background: "rgba(255,255,255,.16)", border: "1px solid rgba(255,255,255,.24)", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 },
  heroTitle: { margin: "12px 0 6px", fontSize: 32, lineHeight: 1.08, fontWeight: 900, letterSpacing: 0 },
  heroText: { margin: "0 0 18px", maxWidth: 760, color: "rgba(255,255,255,.84)", fontSize: 14, lineHeight: 1.65 },
  heroActions: { display: "flex", gap: 10, flexWrap: "wrap" },
  whiteBtn: { border: "none", borderRadius: 14, background: C.white, color: C.redDeep, padding: "11px 14px", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 900, boxShadow: "0 16px 30px -20px rgba(0,0,0,.35)" },
  darkBtn: { border: "none", borderRadius: 14, background: C.black, color: C.white, padding: "11px 14px", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 900, boxShadow: "0 16px 30px -20px rgba(0,0,0,.5)" },
  heroGlass: { display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, padding: 18, borderRadius: 22, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.25)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.22)" },
  heroMetric: { fontSize: 54, lineHeight: .95, letterSpacing: 0, fontWeight: 900 },
  heroMetricLabel: { color: "rgba(255,255,255,.78)", fontSize: 13, fontWeight: 700 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 16 },
  statCard: { background: "rgba(255,255,255,.82)", border: `1px solid ${C.line}`, borderRadius: 22, padding: 18, boxShadow: "0 18px 44px -32px rgba(0,0,0,.28)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" },
  statIcon: { width: 42, height: 42, borderRadius: 15, display: "grid", placeItems: "center", color: C.white, marginBottom: 12, boxShadow: "0 14px 22px -17px rgba(0,0,0,.55)" },
  statValue: { fontSize: 30, fontWeight: 800 },
  statLabel: { color: C.muted, fontSize: 13, marginTop: 3 },
  card: { background: "rgba(255,255,255,.82)", border: `1px solid ${C.line}`, borderRadius: 22, padding: 20, boxShadow: "0 18px 46px -34px rgba(0,0,0,.26)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" },
  cardHead: { display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start", marginBottom: 16 },
  cardTitle: { margin: 0, fontSize: 20, fontWeight: 850, letterSpacing: 0 },
  cardSub: { margin: "5px 0 0", color: C.muted, fontSize: 13 },
  ghostBtn: { border: `1px solid ${C.line}`, background: "rgba(255,255,255,.78)", borderRadius: 13, padding: "9px 12px", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 800, boxShadow: "0 10px 22px -18px rgba(0,0,0,.3)" },
  recentList: { display: "flex", flexDirection: "column", gap: 10 },
  recentRow: { display: "grid", gridTemplateColumns: "42px 1fr auto", alignItems: "center", gap: 12, padding: 12, border: `1px solid ${C.line}`, borderRadius: 16, background: "rgba(255,255,255,.78)", boxShadow: "0 12px 28px -24px rgba(0,0,0,.25)" },
  offerList: { display: "flex", flexDirection: "column", gap: 12 },
  offerCard: { display: "grid", gridTemplateColumns: "46px 1fr auto", gap: 14, alignItems: "center", padding: 15, borderRadius: 18, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.84)", boxShadow: "0 16px 34px -28px rgba(0,0,0,.3)", transition: "transform .2s ease, box-shadow .2s ease" },
  offerIcon: { width: 46, height: 46, borderRadius: 16, display: "grid", placeItems: "center", background: "linear-gradient(135deg, rgba(188,55,46,.12), rgba(245,237,224,.9))", color: C.red, boxShadow: "inset 0 1px 0 rgba(255,255,255,.85)" },
  offerBody: { minWidth: 0 },
  offerTitle: { color: C.ink, fontSize: 14, fontWeight: 900 },
  offerMeta: { marginTop: 4, color: C.muted, fontSize: 12.5, lineHeight: 1.45 },
  offerActions: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" },
  mapLayout: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) 360px", gap: 16, alignItems: "start" },
  mapPanel: { background: "rgba(255,255,255,.82)", border: `1px solid ${C.line}`, borderRadius: 24, padding: 20, boxShadow: "0 22px 52px -34px rgba(0,0,0,.28)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" },
  mapCanvas: { position: "relative", minHeight: 560, borderRadius: 24, overflow: "hidden", border: `1px solid ${C.line}`, background: "#d9e2cf", boxShadow: "inset 0 1px 0 rgba(255,255,255,.55)" },
  tileLayer: { position: "absolute", inset: 0, overflow: "hidden", background: "#d9e2cf" },
  mapTile: { position: "absolute", width: 256, height: 256, objectFit: "cover", userSelect: "none", pointerEvents: "none" },
  mapGridBg: {
    position: "absolute",
    inset: 0,
    backgroundImage: `linear-gradient(rgba(188,55,46,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(188,55,46,.08) 1px, transparent 1px), radial-gradient(circle at 50% 50%, rgba(188,55,46,.14), transparent 16%), radial-gradient(circle at 30% 70%, rgba(59,111,179,.12), transparent 18%), radial-gradient(circle at 75% 30%, rgba(62,142,90,.13), transparent 18%)`,
    backgroundSize: "52px 52px, 52px 52px, 100% 100%, 100% 100%, 100% 100%",
  },
  mapAttribution: { position: "absolute", right: 10, bottom: 10, zIndex: 6, padding: "5px 8px", borderRadius: 999, background: "rgba(255,255,255,.86)", color: C.muted, fontSize: 11, fontWeight: 800, boxShadow: "0 8px 18px -14px rgba(0,0,0,.45)" },
  mapMarker: { position: "absolute", transform: "translate(-50%, -50%)", width: 42, height: 42, borderRadius: 999, border: "3px solid #fff", display: "grid", placeItems: "center", cursor: "pointer", boxShadow: "0 14px 26px -14px rgba(0,0,0,.45)", transition: "transform .18s ease, box-shadow .18s ease", color: C.white },
  driverMarker: { background: C.black, zIndex: 4 },
  collecteMarker: { background: C.red, zIndex: 3 },
  aideMarker: { background: C.blue, zIndex: 3 },
  mapMarkerActive: { transform: "translate(-50%, -50%) scale(1.22)", boxShadow: "0 18px 32px -12px rgba(188,55,46,.55)", zIndex: 5 },
  mapControls: { position: "absolute", left: 14, top: 14, zIndex: 8, display: "flex", flexDirection: "column", gap: 7 },
  mapControlBtn: { width: 38, height: 38, borderRadius: 12, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.94)", color: C.ink, fontSize: 20, fontWeight: 900, cursor: "pointer", boxShadow: "0 10px 22px -16px rgba(0,0,0,.45)" },
  mapControlWide: { minHeight: 34, borderRadius: 12, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.94)", color: C.red, padding: "0 10px", fontSize: 12, fontWeight: 900, cursor: "pointer", boxShadow: "0 10px 22px -16px rgba(0,0,0,.45)" },
  routePanel: { display: "flex", flexDirection: "column", gap: 16 },
  sideTitle: { margin: "0 0 8px", fontSize: 17, fontWeight: 900, color: C.ink },
  selectedStop: { display: "flex", flexDirection: "column", gap: 10 },
  mapPointList: { display: "flex", flexDirection: "column", gap: 8, maxHeight: 360, overflowY: "auto", paddingRight: 4 },
  mapPointRow: { width: "100%", display: "grid", gridTemplateColumns: "12px 1fr auto", alignItems: "center", gap: 10, padding: 11, borderRadius: 15, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.82)", color: C.ink, textAlign: "left", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 10px 22px -20px rgba(0,0,0,.25)" },
  mapPointRowActive: { borderColor: "rgba(188,55,46,.45)", boxShadow: "0 12px 24px -18px rgba(188,55,46,.6)", background: "rgba(188,55,46,.06)" },
  pointKindDot: { width: 10, height: 10, borderRadius: 999, boxShadow: "0 0 0 4px rgba(188,55,46,.08)" },
  distanceBox: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, background: C.cream, color: C.muted },
  mapHint: { padding: 10, borderRadius: 12, background: "rgba(216,155,42,.12)", color: C.amber, fontSize: 12, fontWeight: 800 },
  mapActions: { display: "flex", gap: 8, flexWrap: "wrap" },
  secondaryLink: { border: `1px solid ${C.line}`, borderRadius: 12, background: C.white, color: C.ink, padding: "9px 14px", display: "inline-flex", alignItems: "center", textDecoration: "none", fontWeight: 800 },
  optimizedList: { display: "flex", flexDirection: "column", gap: 8 },
  optimizedRow: { width: "100%", display: "grid", gridTemplateColumns: "32px 1fr auto", alignItems: "center", gap: 10, padding: 11, borderRadius: 15, border: `1px solid ${C.line}`, background: "rgba(255,255,255,.84)", color: C.ink, textAlign: "left", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 10px 22px -20px rgba(0,0,0,.25)" },
  stepBadge: { width: 28, height: 28, borderRadius: 10, display: "grid", placeItems: "center", background: C.red, color: C.white, fontWeight: 900, fontSize: 12 },
  totalRoute: { marginTop: 8, padding: 12, borderRadius: 14, background: "rgba(62,142,90,.12)", color: C.green, fontWeight: 800 },
  rowIcon: { width: 42, height: 42, borderRadius: 15, display: "grid", placeItems: "center", background: "linear-gradient(135deg, rgba(245,237,224,.95), rgba(255,255,255,.9))", color: C.red, boxShadow: "inset 0 1px 0 rgba(255,255,255,.9)" },
  muted: { color: C.muted, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "separate", borderSpacing: "0 8px", fontSize: 13 },
  th: { textAlign: "left", padding: "8px 12px", color: C.muted, textTransform: "uppercase", fontSize: 11 },
  tr: { background: "rgba(255,255,255,.82)" },
  td: { padding: "13px 12px", borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` },
  primaryBtn: { border: "none", borderRadius: 13, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, padding: "10px 13px", display: "inline-flex", gap: 7, alignItems: "center", cursor: "pointer", fontWeight: 850, boxShadow: "0 14px 28px -20px rgba(188,55,46,.8)", transition: "transform .18s ease, box-shadow .18s ease" },
  secondaryBtn: { border: `1px solid ${C.line}`, borderRadius: 13, background: "rgba(255,255,255,.84)", color: C.ink, padding: "10px 14px", display: "inline-flex", gap: 7, alignItems: "center", cursor: "pointer", fontWeight: 800, boxShadow: "0 10px 22px -18px rgba(0,0,0,.25)" },
  profileGrid: { display: "grid", gridTemplateColumns: "minmax(280px, 380px) minmax(360px, 1fr)", gap: 16, alignItems: "start" },
  avatarLarge: { width: 110, height: 110, borderRadius: 999, margin: "6px auto 14px", display: "grid", placeItems: "center", overflow: "hidden", background: `linear-gradient(135deg, ${C.red}, ${C.black})`, color: C.white, fontSize: 32, fontWeight: 800, border: "5px solid #fff", boxShadow: "0 18px 40px -28px rgba(0,0,0,.55)" },
  avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  uploadBox: { display: "flex", justifyContent: "center", alignItems: "center", gap: 8, margin: "16px 0", padding: 12, borderRadius: 14, border: `1px dashed ${C.red}55`, color: C.red, cursor: "pointer", fontWeight: 800 },
  infoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  infoCell: { padding: 11, borderRadius: 12, background: C.white, border: `1px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 4 },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  field: { display: "flex", flexDirection: "column", gap: 6, color: C.muted, fontSize: 11, fontWeight: 800, textTransform: "uppercase" },
  input: { minHeight: 42, borderRadius: 13, border: `1px solid ${C.line}`, padding: "0 12px", color: C.ink, fontSize: 13, fontWeight: 600, background: "rgba(255,255,255,.86)", outline: "none" },
  inputDisabled: { background: "rgba(14,14,16,.045)", color: C.muted, cursor: "not-allowed" },
  checkRow: { minHeight: 42, borderRadius: 12, border: `1px solid ${C.line}`, padding: "0 12px", background: "rgba(62,142,90,.08)", color: C.green, display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 800 },
  checkHint: { display: "block", marginTop: 2, color: C.muted, fontSize: 11, fontWeight: 600, textTransform: "none" },
  checkbox: { width: 17, height: 17, accentColor: C.green },
  textarea: { minHeight: 92, borderRadius: 13, border: `1px solid ${C.line}`, padding: "12px", color: C.ink, fontSize: 13, fontWeight: 600, background: "rgba(255,255,255,.86)", resize: "vertical", fontFamily: "inherit", outline: "none" },
  passwordBox: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14, padding: 14, background: "rgba(14,14,16,.035)", borderRadius: 16 },
  primaryWide: { marginTop: 16, width: "100%", border: "none", borderRadius: 13, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, padding: 14, display: "flex", justifyContent: "center", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 800 },
  stateBox: { minHeight: 260, display: "grid", placeItems: "center", borderRadius: 20, background: "rgba(255,255,255,.72)", border: `1px dashed ${C.line}`, color: C.muted, fontWeight: 700 },
  modalBackdrop: { position: "fixed", inset: 0, zIndex: 40, display: "grid", placeItems: "center", padding: 20, background: "rgba(14,14,16,.45)", backdropFilter: "blur(8px)" },
  modal: { width: "min(560px, 100%)", background: "rgba(255,255,255,.96)", borderRadius: 24, padding: 22, border: "1px solid rgba(255,255,255,.7)", boxShadow: "0 30px 70px -28px rgba(0,0,0,.55)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" },
  modalHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 18 },
  modalTitle: { margin: 0, fontSize: 22, fontWeight: 900, color: C.ink },
  modalSub: { margin: "6px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.5 },
  modalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18, flexWrap: "wrap" },
};
