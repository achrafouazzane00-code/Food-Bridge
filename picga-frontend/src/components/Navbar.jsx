import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ onLoginClick , onSwitchToSignup}) {
  const navigate = useNavigate();

  // Fonction globale pour gérer tous les défilements doux de la navbar
  const handleScrollTo = (e, targetId) => {
    e.preventDefault(); // Empêche le comportement brusque par défaut
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'center' // Aligne l'élément au centre de l'écran de manière douce
      });
    }
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '20px 60px',
      backdropFilter: 'blur(16px)',
      borderBottom: '0px solid rgba(99,220,180,0.1)'
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
        <span style={{
          fontFamily: "'Mrs Saint Delafield', cursive",
          fontSize: '40px',
          color: '#bc372e',
          lineHeight: 1
        }}>
          Food Bridge
        </span>
      </div>

      {/* Liens du menu */}
      <div style={{ display: 'flex', gap: '35px' }}>
        {['Accueil', 'Qui sommes-nous', 'Workflow', 'Social Média' , 'Sponsors'].map(link => (
          <a
            key={link}
            href={link === 'Sponsors' ? '#sponsors-section' :
                link === 'Qui sommes-nous' ? '#qui-sommes-nous' :
                link === 'Accueil' ? '#acceuil' :
                link === 'Workflow' ? '#workflow' :
                link === 'Social Média' ? '#social-media' :
                '#'}
            onClick={(e) => {
              if (link === 'Sponsors') {
                handleScrollTo(e, 'sponsors-section');
              }
              if (link === 'Qui sommes-nous') {
                    handleScrollTo(e, 'qui-sommes-nous');
                  }
              if (link === 'Accueil') {
                                  handleScrollTo(e, 'acceuil');
                                }
                            if (link === 'Social Média') {
                                                              handleScrollTo(e, 'social-media');
                                                            }

                                                        if (link ==='Workflow') {
                                                                                                                      handleScrollTo(e, 'workflow');
                                                                                                                    }
            }}
            style={{
              color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
              fontSize: '18px', letterSpacing: '0.5px',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.target.style.color = '#bc372e'}
            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.7)'}
          >
            {link}
          </a>
        ))}
      </div>

      {/* Boutons d'action */}
      <div style={{
        display: 'flex',
        gap: '6px',
        alignItems: 'center'
      }}>
        <button onClick={onLoginClick} style={{
          padding: '10px 24px',
          background: 'linear-gradient(135deg, #bc372e, #a82519)',
          border: 'none', borderRadius: '8px',
          color: 'white', fontWeight: 600, fontSize: '14px',
          cursor: 'pointer', letterSpacing: '0.5px',
          boxShadow: '0 4px 16px rgba(192,57,43,0.30)'
        }}>
          Se connecter
        </button>

        {/* CORRECTION : Le bouton déclenche maintenant le scroll vers la section d'inscription */}
        <button
          onClick={onSwitchToSignup}
          style={{
            padding: '10px 24px',
            background: 'linear-gradient(135deg, white, beige)',
            border: 'none', borderRadius: '8px',
            color: 'red', fontWeight: 600, fontSize: '14px',
            cursor: 'pointer', letterSpacing: '0.5px',
            boxShadow: '0 4px 16px rgba(192,57,43,0.30)'
          }}
        >
          S'inscrire
        </button>
      </div>
    </nav>
  );
}