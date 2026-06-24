import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import SignupModal from '../components/SignupModal';
import ScrollReveal from '../components/ScrollReveal';
import SocialIcon3D from '../components/SocialIcon3D';
import LoginModal from '../components/LoginModal';
import vid6 from '../assets/vid6.mp4';
import logo1 from '../assets/logosponsors/L1.png';
import logo2 from '../assets/logosponsors/L2.png';
import logo3 from '../assets/logosponsors/L3.png';
import logo4 from '../assets/logosponsors/L4.png';
import logo5 from '../assets/logosponsors/L5.png';
import logo6 from '../assets/logosponsors/L6.png';
import donateurImg from '../assets/donateur.png';
import associationImg from '../assets/association.jpg';
import beneficiaireImg from '../assets/beneficiaire.jpg';
import livreurImg from '../assets/livreur.jpg';
import logo7 from '../assets/logosponsors/L7.png';
import logo8 from '../assets/logosponsors/L8.png';
import logo9 from '../assets/logosponsors/L9.png';
import logo10 from '../assets/logosponsors/L10.png';
import logo11 from '../assets/logosponsors/L11.png';
import logo12 from '../assets/logosponsors/L12.png';
import FloatingCard from '../components/FloatingCard';
import video2 from '../assets/video2.mp4';
import video3 from '../assets/video3.mp4';
import videox from '../assets/videox.mp4';
import videostory1 from '../assets/videostory1.mp4';
import videostory2 from '../assets/videostory2.mp4';
import videostory3 from '../assets/videostory3.mp4';
import videostory4 from '../assets/videostory4.mp4';
import { FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import ScrollStory from '../components/ScrollStory';

export default function Home() {
    const [isLoginOpen, setIsLoginOpen] = useState(false);
      const [isSignupOpen, setIsSignupOpen] = useState(false);
      const [signupInitialRole, setSignupInitialRole] = useState(null);
const registrationRef = useRef(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
const roles = [
  {
    key: "donateur",
    value: "DONATEUR",
    label: "Donateur",
    image: donateurImg,
    description:
      "Partagez vos surplus alimentaires et donnez une seconde vie aux produits non vendus.",
  },
  {
    key: "association",
    value: "ASSOCIATION",
    label: "Association",
    image: associationImg,
    description:
      "Collectez des dons frais pour vos bénéficiaires et gérez vos distributions en un clic.",
  },
  {
    key: "beneficiaire",
    value: "BENEFICIAIRE",
    label: "Bénéficiaire",
    image: beneficiaireImg,
    description:
      "Accédez facilement à des paniers alimentaires de qualité près de chez vous.",
  },
  {
    key: "livreur",
    value: "LIVREUR",
    label: "Livreur",
    image: livreurImg,
    description:
      "Transportez des dons entre commerces, associations et bénéficiaires à votre rythme.",
  },
];

function GoogleIcon() {
  return (
    <svg
      style={{ width: 20, height: 20, marginRight: 10, flexShrink: 0 }}
      viewBox="0 0 533.5 544.3"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path fill="#4285F4" d="M533.5 278.4c0-18.5-1.6-36.6-4.7-54.2H272.1v102.5h146.7c-6.3 34.1-25 62.9-53.2 82.1l86.1 66.7c50.3-46.4 81.7-114.8 81.7-197.1z" />
      <path fill="#34A853" d="M272.1 544.3c72.9 0 134-24.1 178.7-65.4l-86.1-66.7c-24.3 16.3-55.4 26-92.6 26-71.2 0-131.5-48-153-112.7H29.9v68.6c44.6 88.1 136.7 149.6 242.2 149.6z" />
      <path fill="#FBBC05" d="M119.1 315.5c-10.3-30.6-10.3-64 0-94.6V152.3H29.9c-39.8 78.4-39.8 170.7 0 249.1l89.2-68.6z" />
      <path fill="#EA4335" d="M272.1 107.7c38.8-.6 76.3 13.8 104.4 40.6l78.3-78.3C405.1 24.3 339.7-5.8 272.1 5.5 166.6 16.3 74.5 77.8 29.9 165.9l89.2 68.6c21.5-64.7 81.8-112.7 153-112.7z" />
    </svg>
  );
}

function RoleCard({ label, image, onSignup }) {
  return (
    <div
      style={{
        position: "relative",
        minHeight: "520px",
        borderRadius: "26px",
        overflow: "hidden",
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: "0 28px 70px -34px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.24) inset",
        transform: "translateY(0) rotateX(0deg)",
        transition: "transform 420ms cubic-bezier(.16,1,.3,1), box-shadow 420ms cubic-bezier(.16,1,.3,1)",
        border: "1px solid rgba(255,255,255,0.28)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-14px) rotateX(3deg) rotateY(-2deg)";
        e.currentTarget.style.boxShadow = "0 38px 90px -34px rgba(0,0,0,0.68), 0 0 0 1px rgba(188,55,46,0.22)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0) rotateX(0deg) rotateY(0deg)";
        e.currentTarget.style.boxShadow = "0 28px 70px -34px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.24) inset";
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(10,15,30,0.02) 0%, rgba(10,15,30,0.12) 45%, rgba(10,15,30,0.38) 100%)",
          pointerEvents: "none",
        }}
      />
      <div style={{
        position: "relative",
        zIndex: 1,
        display: "flex",
        justifyContent: "center",
        paddingTop: "26px",
      }}>
        <div style={{
          color: "#bc372e",
          fontSize: "16px",
          fontWeight: 300,
          letterSpacing: "1.8px",
          textTransform: "uppercase",
          textAlign: "center",
          textShadow: "0 8px 22px rgba(245,239,230,.75)",
        }}>
          {label}
        </div>
      </div>
      <div style={{
        position: "absolute",
        inset: "18px",
        border: "1px solid rgba(255,255,255,0.18)",
        borderRadius: "20px",
        pointerEvents: "none"
      }} />
      <div
        style={{
          position: "relative",
          width: "100%",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "24px 28px 28px",
          background: "linear-gradient(180deg, rgba(10,15,30,0.00), rgba(10,15,30,0.26))",
          backdropFilter: "blur(3px) saturate(112%)",
          WebkitBackdropFilter: "blur(3px) saturate(112%)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <button
          type="button"
          onClick={onSignup}
          style={{
            width: "auto",
            minWidth: "96px",
            padding: "4px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(188,55,46,.18)",
            background: "rgba(255,255,255,.72)",
            color: "transparent",
            fontSize: "21px",
            fontWeight: 400,
            cursor: "pointer",
            marginBottom: 0,
            letterSpacing: "0px",
            boxShadow: "0 14px 30px -16px rgba(232,220,200,.95), inset 0 1px 0 rgba(255,255,255,.78)",
            transition: "transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease",
            position: "relative",
            display: "block",
            marginLeft: "auto",
            marginRight: "auto",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 18px 38px -14px rgba(232,220,200,1), inset 0 1px 0 rgba(255,255,255,.9)";
            e.currentTarget.style.background = "rgba(255,255,255,.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 14px 30px -16px rgba(232,220,200,.95), inset 0 1px 0 rgba(255,255,255,.78)";
            e.currentTarget.style.background = "rgba(255,255,255,.72)";
          }}
        >
          <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#bc372e", fontFamily: "'Mrs Saint Delafield', cursive", fontSize: "21px", lineHeight: 1 }}>
            S'inscrire
          </span>
          S’inscrire en tant que {label}
        </button>
        <button
          type="button"
          style={{
            width: "100%",
            padding: "14px 20px",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.35)",
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            color: "rgba(255,255,255,0.9)",
            fontSize: "15px",
            fontWeight: 600,
            cursor: "pointer",
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.2s ease, background 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.background = "rgba(255,255,255,0.25)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.background = "rgba(255,255,255,0.15)";
          }}
        >
          <GoogleIcon />
          Continuer avec Google
        </button>
      </div>
    </div>
  );
}
const storySteps = [
  { media: videostory1, title: "Le don", desc: "Un donateur publie un surplus alimentaire avec photos, quantité et date de péremption." },
  { media: videostory2, title: "La vérification", desc: "Un administrateur valide le don pour garantir sa conformité avant publication." },
  { media: videostory3, title: "La collecte", desc: "Un livreur récupère le don et le livre à l'association en toute traçabilité." },
  { media: videostory4, title: "L'impact", desc: "Le don intègre le stock et est redistribué aux bénéficiaires qui en ont besoin." },
];
  const socials = [
    { icon: <FaInstagram />, link: 'https://instagram.com' },
    { icon: <FaFacebook />, link: 'https://facebook.com' },
    { icon: <FaXTwitter />, link: 'https://x.com' },
    { icon: <FaYoutube />, link: 'https://youtube.com' },
  ];
  const handleSwitchToSignup = () => {
      setIsLoginOpen(false);
      setSignupInitialRole(null);
      setIsSignupOpen(true);
    };
  const getRotation = (index) => {
    if (hoveredIndex === null || hoveredIndex === index) return 0;
    return index < hoveredIndex ? 15 : -15;
  };
const sponsorsLogos = [
                     logo1, logo2, logo3, logo4, logo5, logo6, logo7,
                     logo8, logo9, logo10, logo11, logo12
                   ];
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Cible les cartes spécifiques à cette section pour les charger une par une
            const cards = entry.target.querySelectorAll('.card-3d-scroll');
            cards.forEach((card, index) => {
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) rotateX(0deg)';
              }, index * 200); // 200ms de décalage entre chaque carte (Donateur, puis Association, etc.)
            });
            // Désactive l'observateur une fois l'animation jouée
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.7 } // L'animation démarre dès que 15% de la section est visible
    );

    if (registrationRef.current) {
      observer.observe(registrationRef.current);
    }
// Fonction pour calculer l'inclinaison 3D en fonction de la position exacte de la souris
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;


    // Calcule l'angle (max 15 degrés d'inclinaison pour rester élégant)
    const factor = 15;
    const ax = -(y / (box.height / 2)) * factor;
    const ay = (x / (box.width / 2)) * factor;

    card.style.transform = `rotateX(${ax}deg) rotateY(${ay}deg) scale3d(1.04, 1.04, 1.04)`;
    card.style.boxShadow = '0 30px 60px rgba(26, 26, 26, 0.15), 0 0 0 1px rgba(188, 55, 46, 0.1)';
  };

  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.boxShadow = '0 8px 32px rgba(26, 26, 26, 0.04)';
  };
    void handleMouseMove;
    void handleMouseLeave;
    return () => observer.disconnect();
  }, []);


  return (
    <div  style={{ fontFamily: 'Segoe UI, sans-serif', background: '#0a0f1e', color: 'white' }}>

      {/* NAVBAR */}
        <Navbar
                onLoginClick={() => setIsLoginOpen(true)}
                onSwitchToSignup={() => { setSignupInitialRole(null); setIsSignupOpen(true); }}
              />
      {/* HERO */}
      <section id="acceuil" style={{ position: 'relative', height: '100vh', overflow: 'hidden' , margin: '0px' }}>

        {/* Vidéo de fond */}
        <video autoPlay muted loop playsInline style={{
          position: 'absolute', top: 0, left: 0,
          width: '100%', height: '100%',
          objectFit: 'cover', zIndex: 0
        }}>
          <source src={vid6} type="video/mp4" />
        </video>

        {/* Overlay sombre */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1,
          background: 'linear-gradient(to right, rgba(10,15,30,0.55) 45%, rgba(10,15,30,0.15) 100%)'
        }} />


        {/* Contenu hero */}
        <div style={{
          position: 'relative', zIndex: 2,
          height: '100%', display: 'flex',
          alignItems: 'center', padding: '0 48px',
          gap: '48px'
        }}>

          {/* Gauche — Slogan */}
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: '14px', letterSpacing: '3px',
              color: '#bc372e', marginBottom: '16px', textTransform: 'uppercase'
            }}>
              Plateforme Intelligente de Gestion Collaborative Alimentaire
            </div>
            <h1 style={{
              fontSize: '55px', fontWeight: 300, lineHeight: 1.15,
              marginBottom: '20px'
            }}>
              Le pont entre générosité <br />et dignité<br />

            </h1>
            <p style={{
              fontSize: '16px', color: '#EDD9CC',
              lineHeight: 1.5, maxWidth: '460px', marginBottom: '32px'
            }}>
              Food Bridge connecte donateurs, associations, livreurs et bénéficiaires
              pour transformer les surplus alimentaires en aide concrète.
            </p>
            <button style={{
              padding: '14px 32px',
              background: 'linear-gradient(135deg, #bc372e, #a82519)',
              border: 'none', borderRadius: '10px',
              color: 'white', fontWeight: 600, fontSize: '15px',
              cursor: 'pointer', letterSpacing: '0.5px',
              boxShadow: '0 4px 24px #bc372e'
            }}>
              Découvrir la plateforme ↓
            </button>
          </div>
        </div>
      </section>

      {/* SCROLL SECTIONS */}
        {/* SECTION INSCRIPTION AVEC EFFET DE CHARGEMENT AU SCROLL */}
       {/* SECTION INSCRIPTION AVEC EFFET SÉQUENTIEL AU SCROLL */}

             <section
               style={{
                 background: "#F7F4EF",
                 padding: "120px 48px",
                 color: "#1A1A1A",
                 fontFamily: "'Poppins', 'Segoe UI', sans-serif",
                 overflow: "hidden",
               }}
             >
               <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
                 <div style={{ textAlign: "center", marginBottom: "72px" }}>
                   <h2
                     style={{
                       fontSize: "48px",
                       fontWeight: 300,
                       letterSpacing: "0px",
                       marginBottom: "12px",
                       color: "#bc372e",
                     }}
                   >
                     Rejoignez Food Bridge
                   </h2>
                   <p
                     style={{
                       fontSize: "18px",
                       fontWeight: 400,
                       color: "#5F574F",
                       maxWidth: "720px",
                       margin: "0 auto",
                       lineHeight: 1.7,
                     }}
                   >
                     Choisissez votre rôle et connectons ensemble ceux qui ont de la
                     nourriture à ceux qui en ont besoin.
                   </p>
                 </div>

                 <div
                   style={{
                     display: "grid",
                     gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                     gap: "24px",
                   }}
                 >
                   {roles.map((role) => (
                     <RoleCard
                       key={role.key}
                       label={role.label}
                       image={role.image}
                       onSignup={() => { setSignupInitialRole(role.value); setIsSignupOpen(true); }}
                     />
                   ))}
                 </div>
               </div>
             </section>



             {/* =========================================================
                              SECTION : QUI SOMMES-NOUS (DESIGN PREMIUM APPLE STYLE)
                              ========================================================= */}

{/* SECTION QUI SOMMES-NOUS */}
<section id="qui-sommes-nous" style={{ background: '#EDD9CC', padding: '140px 48px', color: '#1d1d1f' }}>

  <div style={{ textAlign: 'center', marginBottom: '100px' }}>
    <h2 style={{ color:'#bc372e', fontSize: '50px', fontWeight: 200, letterSpacing: '-1px', marginBottom: '12px' }}>
      Qui sommes-nous
    </h2>
    <p style={{ fontSize: '20px', color: '#6e6e73' }}>
      Trois constats, une mission
    </p>
  </div>

  {/* BLOC 1 — Vidéo gauche, texte droite */}
  <div style={{ display: 'flex', alignItems: 'center', gap: '60px', maxWidth: '1200px', margin: '0 auto 120px' }}>
    <ScrollReveal direction="left">
    <div style={{
      flex: 1, height: '380px', borderRadius: '20px',
      background: 'white',
      boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
      overflow: 'hidden'
    }}>
      <video autoPlay muted loop playsInline style={{
        width: '100%', height: '100%', objectFit: 'cover'
      }}>
        <source src={video2} type="video/mp4" />
      </video>
    </div>
    </ScrollReveal>
    <ScrollReveal direction="right">
    <FloatingCard
      tag="LE PROBLÈME"
      title="Des tonnes de nourriture jetées chaque jour"
      text="Chaque année, des milliers de tonnes d'aliments encore consommables finissent à la poubelle — restaurants, commerces, marchés. Un gaspillage massif alors que des besoins urgents existent à quelques rues de là."
      delay={0}
    />
    </ScrollReveal>
  </div>

  {/* BLOC 2 — Texte gauche, vidéo droite */}
  <div style={{ display: 'flex', alignItems: 'center', gap: '60px', maxWidth: '1200px', margin: '0 auto 120px' }}>
    <ScrollReveal direction="left">
    <FloatingCard
      tag="LA RÉALITÉ"
      title="Des familles qui peinent à se nourrir"
      text="Sans-abri, familles précaires, personnes isolées — beaucoup n'ont pas accès à une alimentation suffisante et régulière, alors que les surplus existent juste à côté."
      delay={0.5}
    />
    </ScrollReveal>
    <ScrollReveal direction="right">
    <div style={{
          flex: 1, height: '380px', borderRadius: '20px',
          background: 'white',
          boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
          overflow: 'hidden'
        }}>
          <video autoPlay muted loop playsInline style={{
            width: '100%', height: '100%', objectFit: 'cover'
          }}>
            <source src={video3} type="video/mp4" />
          </video>
        </div>
        </ScrollReveal>
  </div>

  {/* BLOC 3 — Vidéo gauche, texte droite */}
  <div style={{ display: 'flex', alignItems: 'center', gap: '60px', maxWidth: '1200px', margin: '0 auto' }}>
    <ScrollReveal direction="left">
    <div style={{
              flex: 1, height: '380px', borderRadius: '20px',
              background: 'white',
              boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
              overflow: 'hidden'
            }}>
              <video autoPlay muted loop playsInline style={{
                width: '100%', height: '100%', objectFit: 'cover'
              }}>
                <source src={videox} type="video/mp4" />
              </video>
            </div>
            </ScrollReveal>
    <ScrollReveal direction="right">
    <FloatingCard
      tag="NOTRE SOLUTION"
      title="Food Bridge relie les deux mondes"
      text="Notre plateforme connecte donateurs, associations, livreurs et bénéficiaires en temps réel, pour transformer chaque surplus en aide concrète, rapide et tracée."
      delay={1}
    />
    </ScrollReveal>
  </div>

</section>


{/* SECTION SOCIAL MEDIA */}
<section id="social-media" style={{ background: 'white', padding: '120px 48px', textAlign: 'center' }}>
  <span style={{
             fontFamily: "'Mrs Saint Delafield', cursive",
             fontSize: '40px',
             color: '#bc372e',
             lineHeight: 1
           }}>
             Food Bridge
           </span>
  <p style={{ fontSize: '25px', color: '#c8ad7f', marginBottom: '64px' }}>
    Rejoignez la communauté Food Bridge sur les réseaux sociaux
  </p>

  <div style={{ display: 'flex', justifyContent: 'center', gap: '40px' }}>
    {socials.map((s, i) => (
      <SocialIcon3D
        key={i}
        icon={s.icon}
        color="#bc372e"
        delay={i * 0.4}
        link={s.link}
        isHovered={hoveredIndex === i}
        rotation={getRotation(i)}
        onHover={() => setHoveredIndex(i)}
        onLeave={() => setHoveredIndex(null)}
      />
    ))}
  </div>
</section>

{/* SECTION WORKFLOW */}
<section id="workflow">
<ScrollStory  steps={storySteps} />
</section>
             {/* SECTION BANDE DE SPONSORS DÉFILANTE */}
{/* SECTION BANDE DE SPONSORS DÉFILANTE AVEC VRAIS LOGOS */}
      <section id="sponsors-section" style={{
        background: '#FFFFFF',
        padding: '60px 0',
        borderTop: '1px solid #E0DCD5',
        borderBottom: '1px solid #E0DCD5',
        overflow: 'hidden',
        position: 'relative'
      }}>
  <div style={{ textAlign: 'center', marginBottom: '40px' }}>
      <h2 style={{
        fontSize: '50px', fontWeight: 200,
        color: '#bc372e', letterSpacing: '-0.5px',
        marginBottom: '8px'
      }}>
        Nos partenaires officiels
      </h2>
      <p style={{ fontSize: '20px', color: '#6e6e73' }}>
        Ensemble, ils soutiennent notre mission
      </p>
    </div>
        <style>{`
          @keyframes scrollInfinite {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .ticker-track {
            display: flex;
            width: max-content;
            gap: 80px;
            animation: scrollInfinite 30s linear infinite;
          }
          .ticker-track:hover {
            animation-play-state: paused;
          }
        `}</style>

        <div className="ticker-track">
          {/* 1ÈRE SÉRIE : LES LOGOS ORIGINAUX */}
          {sponsorsLogos.map((logo, index) => (
            <div
              key={`logo-orig-${index}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '60px', // Hauteur fixe pour harmoniser la bande
                width: '130px', // Largeur de la zone de chaque logo
                filter: 'grayscale(100%)',
                opacity: 0.6,
                transition: 'opacity 0.3s, filter 0.3s',
                cursor: 'pointer'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.filter = 'grayscale(0%)';
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.filter = 'grayscale(100%)';
                e.currentTarget.style.opacity = '0.6';
              }}
            >
              <img
                src={logo}
                alt={`Sponsor officiel ${index + 1}`}
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
              />
            </div>
          ))}

          {/* 2ÈME SÉRIE : LA DUPLICATION POUR L'EFFET INFINI */}
          {sponsorsLogos.map((logo, index) => (
            <div
              key={`logo-dup-${index}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '60px',
                width: '130px',
                filter: 'grayscale(100%)',
                opacity: 0.6,
                transition: 'opacity 0.3s, filter 0.3s',
                cursor: 'pointer'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.filter = 'grayscale(0%)';
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.filter = 'grayscale(100%)';
                e.currentTarget.style.opacity = '0.6';
              }}
            >
              <img
                src={logo}
                alt={`Sponsor officiel ${index + 1}`}
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
              />
            </div>
          ))}
        </div>
      </section>
    {/* FOOTER */}
    <footer style={{
      background: '#bc372e',
      color: 'white',
      padding: '64px 48px 32px'
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '40px',
        maxWidth: '1200px',
        margin: '0 auto 48px'
      }}>

        {/* Colonne 1 — Logo + description */}
        <div>
          <div style={{
            fontFamily: "'Mrs Saint Delafield', cursive",
            fontSize: '40px', color: 'white', marginBottom: '12px'
          }}>
            Food Bridge
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>
            Le pont entre générosité et dignité. Connecter donateurs, associations,
            livreurs et bénéficiaires pour lutter contre le gaspillage alimentaire.
          </p>
        </div>

        {/* Colonne 2 — Navigation */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            NAVIGATION
          </h4>
          {['Accueil', 'Qui sommes-nous', 'Workflow', 'Sponsors'].map(link => (
            <div key={link} style={{ marginBottom: '10px' }}>
              <a href="#" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', textDecoration: 'none' }}>
                {link}
              </a>
            </div>
          ))}
        </div>

        {/* Colonne 3 — Contact */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            CONTACT
          </h4>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
             achraf.ouazzane00@gmail.com
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
             +212 615 914 461
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>
             Rabat, Maroc
          </div>
        </div>

        {/* Colonne 4 — Légal */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            PROJET
          </h4>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
            Projet de Fin d'Études
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>
            EMSI Rabat — 2025/2026
          </div>
        </div>

      </div>

      {/* Ligne de séparation */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.2)',
        paddingTop: '24px',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
          © 2026 Food Bridge — Tous droits réservés. Développé par Achraf Ouazzane et Zineb Younsi.
        </p>
      </div>

    </footer>

    <LoginModal
            isOpen={isLoginOpen}
            onClose={() => setIsLoginOpen(false)}
            onSwitchToSignup={handleSwitchToSignup}
          />

          {/* 5. Configurer la modale d'Inscription */}
          <SignupModal
            isOpen={isSignupOpen}
            onClose={() => { setIsSignupOpen(false); setSignupInitialRole(null); }}
            initialRole={signupInitialRole}
          />
    </div>
  );
}
