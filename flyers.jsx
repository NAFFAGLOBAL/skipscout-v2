// DTM × Sony Hall — flyer directions
// Three premium directions across IG Story (1080×1920) and IG Post (1080×1350)
// Aesthetic: dark luxury — black, warm gold, off-white, condensed sans + serif accents

const PORTRAIT = 'assets/dtm-portrait.jpg';

// ============================================================
// Shared tokens
// ============================================================
const tokens = {
  ink: '#050403',
  inkSoft: '#0d0a07',
  charcoal: '#1a1612',
  bone: '#f4ede0',
  boneSoft: '#d8cdb8',
  gold: '#c8a049',
  goldHi: '#f5d98a',
  goldDeep: '#8a6420',
  rule: 'rgba(200,160,73,0.35)',
};

// SVG gold-foil gradient applied to text via background-clip
const GOLD_FOIL = `linear-gradient(180deg,
  #f5d98a 0%, #e9c466 18%, #c8a049 38%,
  #7a5418 52%, #c8a049 64%, #f5d98a 82%, #b78736 100%)`;

const GOLD_FOIL_FLAT = `linear-gradient(180deg,
  #f5d98a 0%, #c8a049 50%, #8a6420 100%)`;

// Reusable subtle film-grain / noise pattern via SVG dataURI
const NOISE = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>`
)}")`;

// Inline SVG NYC skyline silhouette (simplified, original)
const Skyline = ({ fill = '#000', opacity = 0.55, style }) => (
  <svg viewBox="0 0 1080 220" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: '100%', ...style }}>
    <path
      fill={fill}
      opacity={opacity}
      d="M0,220 V120 L18,120 L20,90 L24,90 L26,120 L60,120 L60,80 L84,80 L86,40 L92,40 L92,80 L120,80 L120,140 L160,140 L160,60 L168,60 L168,20 L176,20 L178,60 L210,60 L210,130 L260,130 L260,90 L296,90 L298,40 L308,40 L308,90 L344,90 L344,150 L380,150 L380,110 L420,110 L420,70 L450,70 L450,30 L460,30 L462,70 L500,70 L500,140 L552,140 L552,90 L590,90 L592,50 L602,50 L602,90 L640,90 L640,160 L688,160 L688,100 L724,100 L724,40 L734,40 L734,100 L772,100 L772,140 L816,140 L816,80 L850,80 L852,30 L862,30 L862,80 L902,80 L902,150 L944,150 L944,110 L982,110 L982,60 L1010,60 L1012,30 L1022,30 L1022,60 L1080,60 L1080,220 Z"
    />
  </svg>
);

const PinIcon = ({ size = 14, color = tokens.gold }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', verticalAlign: '-2px' }}>
    <path d="M12 2C7.6 2 4 5.5 4 9.7c0 5.6 7.2 11.4 7.5 11.7.3.2.7.2 1 0C12.8 21.1 20 15.3 20 9.7 20 5.5 16.4 2 12 2z" stroke={color} strokeWidth="1.6" />
    <circle cx="12" cy="9.7" r="2.5" stroke={color} strokeWidth="1.6" />
  </svg>
);

const ClockIcon = ({ size = 14, color = tokens.gold }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', verticalAlign: '-2px' }}>
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6" />
    <path d="M12 6.5V12L15.5 14" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

// Diamond ornament between meta items
const Dot = ({ color = tokens.gold }) => (
  <span style={{
    display: 'inline-block', width: 5, height: 5, transform: 'rotate(45deg)',
    background: color, margin: '0 12px', verticalAlign: 'middle', opacity: 0.8,
  }} />
);

// Foil text helper
const Foil = ({ children, style, flat = false }) => (
  <span style={{
    backgroundImage: flat ? GOLD_FOIL_FLAT : GOLD_FOIL,
    WebkitBackgroundClip: 'text', backgroundClip: 'text',
    WebkitTextFillColor: 'transparent', color: 'transparent',
    ...style,
  }}>{children}</span>
);

// "NOIR" wordmark (custom — not the user's exact logo)
const NoirMark = ({ color = tokens.bone, size = 11 }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center', gap: 8,
    fontFamily: '"Bodoni Moda", "Didot", serif', fontWeight: 600,
    fontSize: size, letterSpacing: '0.32em', color, textTransform: 'uppercase',
  }}>
    <svg width={size + 4} height={size + 4} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2.4" fill={color} />
    </svg>
    <span>Le Noir</span>
    <span style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontWeight: 400, letterSpacing: '0.18em', textTransform: 'lowercase', opacity: 0.7 }}>entertainment</span>
  </div>
);

// "Partage Foundation" mark (custom)
const PartageMark = ({ color = tokens.bone, size = 11 }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center', gap: 8,
    fontFamily: '"Bodoni Moda", "Didot", serif', fontWeight: 600,
    fontSize: size, letterSpacing: '0.28em', color, textTransform: 'uppercase',
  }}>
    <svg width={size + 4} height={size + 4} viewBox="0 0 24 24" fill="none">
      <path d="M12 20 C 6 16, 3 12, 3 8 C 3 5.5, 5 4, 7 4 C 9 4, 11 5.5, 12 7.5 C 13 5.5, 15 4, 17 4 C 19 4, 21 5.5, 21 8 C 21 12, 18 16, 12 20 Z" stroke={color} strokeWidth="1.2" fill="none" />
    </svg>
    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1, gap: 2 }}>
      <span>Partage</span>
      <span style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontWeight: 400, letterSpacing: '0.16em', textTransform: 'lowercase', opacity: 0.75, fontSize: size - 2 }}>foundation</span>
    </div>
  </div>
);

// ============================================================
// VARIATION A — "MARQUEE"  (Story 1080×1920)
// Centered hero, monolithic gold DTM lockup, billboard hierarchy
// ============================================================
function FlyerA_Story() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: tokens.ink,
      fontFamily: '"Bebas Neue", "Oswald", "Impact", sans-serif',
      color: tokens.bone, overflow: 'hidden',
    }}>
      {/* radial gold light behind hero */}
      <div style={{
        position: 'absolute', left: '50%', top: '34%', transform: 'translate(-50%, -50%)',
        width: 1400, height: 1400,
        background: 'radial-gradient(closest-side, rgba(200,160,73,0.38), rgba(200,160,73,0.08) 45%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Faded side-profile silhouettes */}
      <div style={{
        position: 'absolute', left: -180, top: 220, width: 700, height: 900,
        backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '40% 30%',
        filter: 'grayscale(1) brightness(0.45) contrast(1.2)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 60%, transparent 95%)',
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 60%, transparent 95%)',
        opacity: 0.55, mixBlendMode: 'screen',
      }} />
      <div style={{
        position: 'absolute', right: -180, top: 220, width: 700, height: 900,
        backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '60% 30%',
        transform: 'scaleX(-1)',
        filter: 'grayscale(1) brightness(0.45) contrast(1.2)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 60%, transparent 95%)',
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 60%, transparent 95%)',
        opacity: 0.45, mixBlendMode: 'screen',
      }} />

      {/* corner deco */}
      <div style={{ position: 'absolute', top: 36, left: 36, right: 36, bottom: 36, border: `1px solid ${tokens.rule}`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 56, left: 56, right: 56, bottom: 56, border: `1px solid rgba(200,160,73,0.18)`, pointerEvents: 'none' }} />

      {/* Top: presenters */}
      <div style={{ position: 'absolute', top: 96, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontWeight: 400,
          fontSize: 22, letterSpacing: '0.32em', color: tokens.boneSoft, textTransform: 'uppercase',
        }}>Le Noir Entertainment <span style={{ color: tokens.gold, margin: '0 10px' }}>&</span> Partage Foundation</div>
        <div style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontWeight: 400,
          fontSize: 18, letterSpacing: '0.5em', color: tokens.gold, marginTop: 14, textTransform: 'uppercase',
        }}>— present —</div>
      </div>

      {/* Hero portrait */}
      <div style={{
        position: 'absolute', left: '50%', top: 250, transform: 'translateX(-50%)',
        width: 760, height: 1010, overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '50% 18%',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 80% at 50% 38%, #000 50%, transparent 90%)',
          maskImage: 'radial-gradient(ellipse 70% 80% at 50% 38%, #000 50%, transparent 90%)',
          filter: 'contrast(1.08) brightness(1.02)',
        }} />
      </div>

      {/* DTM monolith (between presenters & portrait, behind face) */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center',
        fontFamily: '"Anton", "Bebas Neue", Impact, sans-serif',
        fontSize: 520, lineHeight: 0.85, letterSpacing: '-0.02em',
        background: GOLD_FOIL, WebkitBackgroundClip: 'text', backgroundClip: 'text',
        WebkitTextFillColor: 'transparent', color: 'transparent',
        textShadow: '0 0 0 transparent',
        filter: 'drop-shadow(0 18px 40px rgba(200,160,73,0.18))',
      }}>DTM</div>

      {/* "live in" cursive */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center',
        fontFamily: '"Pinyon Script", "Allura", cursive', fontSize: 96, lineHeight: 1,
        color: tokens.goldHi, fontWeight: 400,
        textShadow: '0 4px 20px rgba(200,160,73,0.25)',
      }}>Live in</div>

      {/* New York lockup */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1310, textAlign: 'center',
        fontFamily: '"Anton", "Bebas Neue", Impact, sans-serif',
        fontSize: 168, lineHeight: 0.9, letterSpacing: '0.02em', color: tokens.bone,
      }}>NEW YORK CITY</div>

      {/* gold rule */}
      <div style={{ position: 'absolute', left: '50%', top: 1490, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 14, color: tokens.gold }}>
        <div style={{ width: 80, height: 1, background: tokens.gold }} />
        <div style={{ width: 6, height: 6, transform: 'rotate(45deg)', background: tokens.gold }} />
        <div style={{ width: 80, height: 1, background: tokens.gold }} />
      </div>

      {/* Sony Hall + date */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1530, textAlign: 'center',
        fontFamily: '"Bebas Neue", sans-serif', fontSize: 110, lineHeight: 0.95, letterSpacing: '0.04em',
        background: GOLD_FOIL_FLAT, WebkitBackgroundClip: 'text', backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>SONY HALL</div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center',
        fontFamily: '"Bebas Neue", sans-serif', fontSize: 56, lineHeight: 1, letterSpacing: '0.18em',
        color: tokens.bone,
      }}>SATURDAY · NOV 28 · 2026</div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1730, textAlign: 'center',
        fontFamily: '"Inter", sans-serif', fontSize: 22, letterSpacing: '0.28em',
        color: tokens.boneSoft, textTransform: 'uppercase',
      }}>
        <PinIcon size={14} /> &nbsp;235 W 46th St, New York
        <Dot />
        <ClockIcon size={14} /> &nbsp;Doors 9PM
        <Dot />
        <span style={{ color: tokens.gold }}>21+</span>
      </div>

      {/* Footer presenters */}
      <div style={{
        position: 'absolute', bottom: 80, left: 80, right: 80,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <NoirMark size={11} />
        <div style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic',
          fontSize: 16, letterSpacing: '0.3em', color: tokens.gold, textTransform: 'uppercase',
        }}>Tickets · @dtm.officiel</div>
        <PartageMark size={11} />
      </div>

      {/* film grain */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, opacity: 0.12, pointerEvents: 'none', mixBlendMode: 'overlay' }} />
    </div>
  );
}

// ============================================================
// VARIATION B — "EDITORIAL"  (Story 1080×1920)
// Vertical strip · large date stamp · NYC skyline · refined editorial type
// ============================================================
function FlyerB_Story() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: tokens.ink, color: tokens.bone, overflow: 'hidden',
      fontFamily: '"Inter", sans-serif',
    }}>
      {/* warm vignette */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 50% 35%, rgba(200,160,73,0.22), transparent 55%), radial-gradient(ellipse at 50% 110%, rgba(200,160,73,0.18), transparent 50%)',
      }} />

      {/* skyline at bottom */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, opacity: 0.5 }}>
        <Skyline fill={tokens.gold} opacity={0.18} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 220 }}>
        <Skyline fill="#000" opacity={1} />
      </div>

      {/* Big portrait */}
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 220, height: 1080, overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '50% 22%',
          filter: 'contrast(1.1) saturate(0.95)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 70%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 70%, transparent 100%)',
        }} />
      </div>

      {/* top frame */}
      <div style={{ position: 'absolute', top: 60, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{
          fontFamily: '"Bodoni Moda", serif', fontStyle: 'italic', fontWeight: 400,
          fontSize: 16, letterSpacing: '0.36em', color: tokens.boneSoft, textTransform: 'uppercase',
        }}>Le Noir × Partage Fdn.</div>
        <div style={{
          fontFamily: '"Inter", sans-serif', fontWeight: 600,
          fontSize: 13, letterSpacing: '0.4em', color: tokens.gold,
        }}>VOL · 01 / NYC</div>
      </div>

      {/* "presents" small */}
      <div style={{
        position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center',
        fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic',
        fontSize: 28, letterSpacing: '0.4em', color: tokens.gold, textTransform: 'uppercase',
      }}>— presents —</div>

      {/* Large DTM, vertically thin gold */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 175, textAlign: 'center',
        fontFamily: '"Bebas Neue", sans-serif',
        fontSize: 280, lineHeight: 0.85, letterSpacing: '0.02em',
        background: GOLD_FOIL, WebkitBackgroundClip: 'text', backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>DTM</div>

      {/* date stamp circle, left */}
      <div style={{
        position: 'absolute', left: 50, top: 720, width: 220, height: 220, borderRadius: '50%',
        border: `1px solid ${tokens.gold}`, color: tokens.bone,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(5,4,3,0.55)', backdropFilter: 'blur(2px)',
      }}>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 22, letterSpacing: '0.32em', color: tokens.gold }}>SAT</div>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 90, lineHeight: 0.85, letterSpacing: '0', marginTop: 4 }}>28</div>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 22, letterSpacing: '0.32em', color: tokens.gold }}>NOV · 26</div>
      </div>

      {/* right vertical type — 21+ */}
      <div style={{
        position: 'absolute', right: 56, top: 740, transform: 'rotate(90deg)', transformOrigin: 'right top',
        fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: 13, letterSpacing: '0.5em',
        color: tokens.gold, textTransform: 'uppercase',
      }}>21 + · Cultural Night Experience</div>

      {/* Lower block - venue */}
      <div style={{ position: 'absolute', left: 80, right: 80, top: 1320, textAlign: 'center' }}>
        <div style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontWeight: 400,
          fontSize: 30, letterSpacing: '0.34em', color: tokens.gold, textTransform: 'uppercase',
        }}>at the legendary</div>
        <div style={{
          fontFamily: '"Bodoni Moda", "Didot", serif', fontWeight: 600,
          fontSize: 134, letterSpacing: '0.04em', color: tokens.bone, marginTop: 8, lineHeight: 1,
        }}>Sony Hall</div>
        <div style={{
          fontFamily: '"Inter", sans-serif', fontWeight: 500,
          fontSize: 22, letterSpacing: '0.32em', color: tokens.boneSoft,
          marginTop: 18, textTransform: 'uppercase',
        }}>235 West 46th Street · New York, NY 10036</div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, marginTop: 28, color: tokens.bone, fontSize: 19, letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 500 }}>
          <span><ClockIcon /> &nbsp;Doors 9 PM</span>
          <span style={{ color: tokens.gold }}>◆</span>
          <span>Live · DJs · Comedy · Dance</span>
        </div>
      </div>

      {/* Tickets ribbon */}
      <div style={{
        position: 'absolute', left: 80, right: 80, bottom: 220,
        display: 'flex', justifyContent: 'space-between', alignItems: 'stretch',
        background: 'linear-gradient(180deg, rgba(200,160,73,0.08), rgba(200,160,73,0.02))',
        border: `1px solid ${tokens.rule}`, padding: '22px 30px',
      }}>
        <div>
          <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 18, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>General Admission</div>
          <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 44, letterSpacing: '0.06em', color: tokens.bone }}>$55<span style={{ fontSize: 22, color: tokens.boneSoft }}> early bird</span></div>
        </div>
        <div style={{ width: 1, background: tokens.rule }} />
        <div>
          <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 18, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>VIP Access</div>
          <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 44, letterSpacing: '0.06em', color: tokens.bone }}>$150<span style={{ fontSize: 22, color: tokens.boneSoft }}> + tables</span></div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ position: 'absolute', bottom: 80, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <NoirMark size={11} />
        <div style={{ fontFamily: '"Inter", sans-serif', fontSize: 12, letterSpacing: '0.4em', color: tokens.gold, textTransform: 'uppercase' }}>Tickets · launch May 9</div>
        <PartageMark size={11} />
      </div>

      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, opacity: 0.1, pointerEvents: 'none', mixBlendMode: 'overlay' }} />
    </div>
  );
}

// ============================================================
// VARIATION C — "BILLBOARD"  (Story 1080×1920)
// Asymmetric grid, huge "DTM 26" stencil treatment, ticket card, callouts
// ============================================================
function FlyerC_Story() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: tokens.inkSoft, color: tokens.bone, overflow: 'hidden',
      fontFamily: '"Inter", sans-serif',
    }}>
      {/* gold diagonal strip behind */}
      <div style={{
        position: 'absolute', left: -200, top: 380, right: -200, height: 700,
        background: `linear-gradient(115deg, transparent 20%, rgba(200,160,73,0.18) 35%, rgba(200,160,73,0.32) 50%, rgba(200,160,73,0.10) 70%, transparent 85%)`,
        transform: 'rotate(-8deg)',
      }} />

      {/* Hero portrait — right-aligned, large */}
      <div style={{ position: 'absolute', right: -60, top: 220, width: 900, height: 1200, overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '40% 24%',
          filter: 'contrast(1.12) brightness(1.0)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 90% at 50% 35%, #000 55%, transparent 95%)',
          maskImage: 'radial-gradient(ellipse 80% 90% at 50% 35%, #000 55%, transparent 95%)',
        }} />
      </div>

      {/* Top bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 60px', borderBottom: `1px solid ${tokens.rule}`,
        background: 'linear-gradient(180deg, rgba(200,160,73,0.06), transparent)',
      }}>
        <div style={{
          fontFamily: '"Bebas Neue", sans-serif', fontSize: 18, letterSpacing: '0.4em',
          color: tokens.gold,
        }}>NOIR ENT × PARTAGE FDN</div>
        <div style={{
          fontFamily: '"Bebas Neue", sans-serif', fontSize: 18, letterSpacing: '0.4em',
          color: tokens.bone,
        }}>FILE / 11.28.26 — NYC</div>
      </div>

      {/* DTM stencil — huge, left aligned, outline */}
      <div style={{
        position: 'absolute', left: 60, top: 180,
        fontFamily: '"Anton", sans-serif', fontWeight: 400,
        fontSize: 460, lineHeight: 0.85, letterSpacing: '-0.04em',
        WebkitTextStroke: `2px ${tokens.gold}`, WebkitTextFillColor: 'transparent',
        color: 'transparent',
        zIndex: 0,
      }}>DTM</div>

      {/* Year stamp behind */}
      <div style={{
        position: 'absolute', right: 60, top: 200,
        fontFamily: '"Bebas Neue", sans-serif', fontSize: 220, lineHeight: 0.85, letterSpacing: '0',
        background: GOLD_FOIL, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
        opacity: 0.55, zIndex: 0,
      }}>'26</div>

      {/* "LIVE / IN / NYC" stacked left mid */}
      <div style={{
        position: 'absolute', left: 60, top: 920, zIndex: 2,
      }}>
        <div style={{
          display: 'inline-block', padding: '6px 14px', background: tokens.gold, color: tokens.ink,
          fontFamily: '"Bebas Neue", sans-serif', fontSize: 28, letterSpacing: '0.4em', fontWeight: 600,
        }}>LIVE FROM AFRICA</div>
        <div style={{
          fontFamily: '"Anton", sans-serif', fontSize: 220, lineHeight: 0.86,
          color: tokens.bone, marginTop: 18, letterSpacing: '-0.02em',
        }}>NEW<br/>YORK</div>
        <div style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic',
          fontSize: 56, color: tokens.gold, marginTop: -10,
        }}>—a cultural night.</div>
      </div>

      {/* Right column ticket card */}
      <div style={{
        position: 'absolute', right: 60, bottom: 320, width: 420,
        background: tokens.ink, border: `1px solid ${tokens.gold}`,
        padding: '28px 28px 30px', boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          fontFamily: '"Bebas Neue", sans-serif', fontSize: 22, letterSpacing: '0.4em', color: tokens.gold,
        }}>ADMIT ONE</div>
        <div style={{
          fontFamily: '"Anton", sans-serif', fontSize: 84, lineHeight: 0.9, color: tokens.bone, marginTop: 6,
          background: GOLD_FOIL_FLAT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>SONY<br/>HALL</div>
        <div style={{ height: 1, background: tokens.rule, margin: '18px 0' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px', fontFamily: '"Inter", sans-serif' }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>Date</div>
            <div style={{ fontSize: 19, color: tokens.bone, marginTop: 4, fontWeight: 600 }}>Sat · Nov 28</div>
          </div>
          <div>
            <div style={{ fontSize: 11, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>Doors</div>
            <div style={{ fontSize: 19, color: tokens.bone, marginTop: 4, fontWeight: 600 }}>9:00 PM · 21+</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: 11, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>Address</div>
            <div style={{ fontSize: 16, color: tokens.bone, marginTop: 4 }}>235 W 46th Street, New York</div>
          </div>
        </div>
        <div style={{ height: 1, background: tokens.rule, margin: '18px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.32em', color: tokens.boneSoft, textTransform: 'uppercase' }}>From</div>
            <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 56, lineHeight: 1, color: tokens.bone }}>$55</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, letterSpacing: '0.32em', color: tokens.boneSoft, textTransform: 'uppercase' }}>VIP</div>
            <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 56, lineHeight: 1, color: tokens.gold }}>$150</div>
          </div>
        </div>
      </div>

      {/* Callouts strip */}
      <div style={{
        position: 'absolute', left: 60, right: 60, bottom: 200,
        display: 'flex', flexWrap: 'wrap', gap: 10, zIndex: 3,
      }}>
        {['Live performance', 'Guest artists', 'DJ set', 'Cultural dance', 'Comedy', 'Full bar', 'VIP tables'].map(c => (
          <span key={c} style={{
            display: 'inline-block', padding: '6px 14px',
            border: `1px solid ${tokens.rule}`, color: tokens.boneSoft,
            fontSize: 13, letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 500,
          }}>{c}</span>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute', bottom: 60, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 22,
        borderTop: `1px solid ${tokens.rule}`,
      }}>
        <NoirMark size={11} />
        <div style={{ display: 'flex', gap: 22, color: tokens.gold, fontFamily: '"Inter", sans-serif', fontSize: 12, letterSpacing: '0.32em' }}>
          <span>@DTM.OFFICIEL</span>
          <span style={{ color: tokens.boneSoft }}>·</span>
          <span>TICKETS · MAY 9</span>
        </div>
        <PartageMark size={11} />
      </div>

      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, opacity: 0.1, pointerEvents: 'none', mixBlendMode: 'overlay' }} />
    </div>
  );
}

// ============================================================
// VARIATION A — POST 1080×1350
// ============================================================
function FlyerA_Post() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: tokens.ink, color: tokens.bone, overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', left: '50%', top: '40%', transform: 'translate(-50%, -50%)',
        width: 1100, height: 1100,
        background: 'radial-gradient(closest-side, rgba(200,160,73,0.34), rgba(200,160,73,0.06) 50%, transparent 75%)',
      }} />

      <div style={{
        position: 'absolute', left: -130, top: 160, width: 540, height: 700,
        backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '40% 30%',
        filter: 'grayscale(1) brightness(0.45) contrast(1.2)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 65%, transparent 95%)',
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 65%, transparent 95%)',
        opacity: 0.55, mixBlendMode: 'screen',
      }} />
      <div style={{
        position: 'absolute', right: -130, top: 160, width: 540, height: 700,
        backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '60% 30%',
        transform: 'scaleX(-1)',
        filter: 'grayscale(1) brightness(0.45) contrast(1.2)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 65%, transparent 95%)',
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%, #000 65%, transparent 95%)',
        opacity: 0.45, mixBlendMode: 'screen',
      }} />

      <div style={{ position: 'absolute', top: 32, left: 32, right: 32, bottom: 32, border: `1px solid ${tokens.rule}` }} />

      {/* Presenters */}
      <div style={{ position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 18, letterSpacing: '0.36em', color: tokens.boneSoft, textTransform: 'uppercase' }}>Le Noir Ent. <span style={{ color: tokens.gold }}>&</span> Partage Foundation</div>
        <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 14, letterSpacing: '0.5em', color: tokens.gold, marginTop: 8, textTransform: 'uppercase' }}>— present —</div>
      </div>

      {/* Portrait */}
      <div style={{
        position: 'absolute', left: '50%', top: 180, transform: 'translateX(-50%)',
        width: 620, height: 760,
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '50% 18%',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 80% at 50% 38%, #000 50%, transparent 90%)',
          maskImage: 'radial-gradient(ellipse 70% 80% at 50% 38%, #000 50%, transparent 90%)',
        }} />
      </div>

      {/* DTM monolith */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center',
        fontFamily: '"Anton", sans-serif', fontSize: 380, lineHeight: 0.85, letterSpacing: '-0.02em',
        background: GOLD_FOIL, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
        filter: 'drop-shadow(0 14px 30px rgba(200,160,73,0.18))',
      }}>DTM</div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center',
        fontFamily: '"Pinyon Script", cursive', fontSize: 64, color: tokens.goldHi,
      }}>Live in</div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 920, textAlign: 'center',
        fontFamily: '"Anton", sans-serif', fontSize: 124, lineHeight: 0.9, letterSpacing: '0.02em', color: tokens.bone,
      }}>NEW YORK CITY</div>

      <div style={{ position: 'absolute', left: '50%', top: 1060, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 60, height: 1, background: tokens.gold }} />
        <div style={{ width: 6, height: 6, transform: 'rotate(45deg)', background: tokens.gold }} />
        <div style={{ width: 60, height: 1, background: tokens.gold }} />
      </div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1090, textAlign: 'center',
        fontFamily: '"Bebas Neue", sans-serif', fontSize: 84, lineHeight: 0.95, letterSpacing: '0.04em',
        background: GOLD_FOIL_FLAT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>SONY HALL</div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center',
        fontFamily: '"Bebas Neue", sans-serif', fontSize: 36, lineHeight: 1, letterSpacing: '0.2em', color: tokens.bone,
      }}>SAT · NOV 28 · 2026</div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1235, textAlign: 'center',
        fontSize: 14, letterSpacing: '0.3em', color: tokens.boneSoft, textTransform: 'uppercase', fontFamily: '"Inter", sans-serif',
      }}>
        <PinIcon size={12} /> 235 W 46th St &nbsp;<span style={{ color: tokens.gold }}>◆</span>&nbsp; <ClockIcon size={12} /> Doors 9PM &nbsp;<span style={{ color: tokens.gold }}>◆</span>&nbsp; <span style={{ color: tokens.gold }}>21+</span>
      </div>

      <div style={{
        position: 'absolute', bottom: 60, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <NoirMark size={10} />
        <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 13, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>@dtm.officiel</div>
        <PartageMark size={10} />
      </div>

      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, opacity: 0.12, pointerEvents: 'none', mixBlendMode: 'overlay' }} />
    </div>
  );
}

// ============================================================
// VARIATION C — POST 1080×1350
// ============================================================
function FlyerC_Post() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: tokens.inkSoft, color: tokens.bone, overflow: 'hidden',
      fontFamily: '"Inter", sans-serif',
    }}>
      <div style={{
        position: 'absolute', left: -200, top: 280, right: -200, height: 480,
        background: `linear-gradient(115deg, transparent 20%, rgba(200,160,73,0.15) 35%, rgba(200,160,73,0.28) 50%, rgba(200,160,73,0.10) 70%, transparent 85%)`,
        transform: 'rotate(-8deg)',
      }} />
      <div style={{ position: 'absolute', right: -60, top: 140, width: 700, height: 920, overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${PORTRAIT})`, backgroundSize: 'cover', backgroundPosition: '40% 24%',
          filter: 'contrast(1.12)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 90% at 50% 35%, #000 55%, transparent 95%)',
          maskImage: 'radial-gradient(ellipse 80% 90% at 50% 35%, #000 55%, transparent 95%)',
        }} />
      </div>

      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 90,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 50px',
        borderBottom: `1px solid ${tokens.rule}`,
      }}>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 14, letterSpacing: '0.4em', color: tokens.gold }}>NOIR ENT × PARTAGE FDN</div>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 14, letterSpacing: '0.4em', color: tokens.bone }}>11.28.26 · NYC</div>
      </div>

      <div style={{
        position: 'absolute', left: 50, top: 130,
        fontFamily: '"Anton", sans-serif', fontSize: 340, lineHeight: 0.85, letterSpacing: '-0.04em',
        WebkitTextStroke: `2px ${tokens.gold}`, WebkitTextFillColor: 'transparent', color: 'transparent',
      }}>DTM</div>

      <div style={{ position: 'absolute', left: 50, top: 580 }}>
        <div style={{
          display: 'inline-block', padding: '5px 12px', background: tokens.gold, color: tokens.ink,
          fontFamily: '"Bebas Neue", sans-serif', fontSize: 22, letterSpacing: '0.4em', fontWeight: 600,
        }}>LIVE FROM AFRICA</div>
        <div style={{
          fontFamily: '"Anton", sans-serif', fontSize: 160, lineHeight: 0.86,
          color: tokens.bone, marginTop: 14, letterSpacing: '-0.02em',
        }}>NEW<br/>YORK</div>
        <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 40, color: tokens.gold, marginTop: -4 }}>—a cultural night.</div>
      </div>

      {/* Ticket card */}
      <div style={{
        position: 'absolute', right: 50, bottom: 220, width: 360,
        background: tokens.ink, border: `1px solid ${tokens.gold}`, padding: '22px 22px 24px',
      }}>
        <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 18, letterSpacing: '0.4em', color: tokens.gold }}>ADMIT ONE</div>
        <div style={{
          fontFamily: '"Anton", sans-serif', fontSize: 64, lineHeight: 0.9, marginTop: 6,
          background: GOLD_FOIL_FLAT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>SONY<br/>HALL</div>
        <div style={{ height: 1, background: tokens.rule, margin: '14px 0' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>Date</div>
            <div style={{ fontSize: 16, color: tokens.bone, marginTop: 3, fontWeight: 600 }}>Sat · Nov 28</div>
          </div>
          <div>
            <div style={{ fontSize: 9, letterSpacing: '0.32em', color: tokens.gold, textTransform: 'uppercase' }}>Doors</div>
            <div style={{ fontSize: 16, color: tokens.bone, marginTop: 3, fontWeight: 600 }}>9 PM · 21+</div>
          </div>
        </div>
        <div style={{ height: 1, background: tokens.rule, margin: '14px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: '0.32em', color: tokens.boneSoft, textTransform: 'uppercase' }}>From</div>
            <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 44, lineHeight: 1, color: tokens.bone }}>$55</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 9, letterSpacing: '0.32em', color: tokens.boneSoft, textTransform: 'uppercase' }}>VIP</div>
            <div style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 44, lineHeight: 1, color: tokens.gold }}>$150</div>
          </div>
        </div>
      </div>

      <div style={{
        position: 'absolute', left: 50, right: 50, bottom: 130,
        display: 'flex', flexWrap: 'wrap', gap: 8,
      }}>
        {['Live', 'Guest artists', 'DJs', 'Dance', 'Comedy', 'Full bar', 'VIP tables'].map(c => (
          <span key={c} style={{
            padding: '4px 10px', border: `1px solid ${tokens.rule}`, color: tokens.boneSoft,
            fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 500,
          }}>{c}</span>
        ))}
      </div>

      <div style={{
        position: 'absolute', bottom: 40, left: 50, right: 50,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16,
        borderTop: `1px solid ${tokens.rule}`,
      }}>
        <NoirMark size={10} />
        <div style={{ color: tokens.gold, fontSize: 11, letterSpacing: '0.32em' }}>@DTM.OFFICIEL · MAY 9</div>
        <PartageMark size={10} />
      </div>

      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, opacity: 0.1, pointerEvents: 'none', mixBlendMode: 'overlay' }} />
    </div>
  );
}

// ============================================================
// Mount
// ============================================================
function App() {
  return (
    <DesignCanvas>
      <DCSection id="story" title="Instagram Story · 1080 × 1920" subtitle="Three premium directions for the DTM concert flyer — dark luxury, gold + bone, original lockups">
        <DCArtboard id="a-story" label="A · Marquee" width={1080} height={1920}>
          <FlyerA_Story />
        </DCArtboard>
        <DCArtboard id="b-story" label="B · Editorial" width={1080} height={1920}>
          <FlyerB_Story />
        </DCArtboard>
        <DCArtboard id="c-story" label="C · Billboard" width={1080} height={1920}>
          <FlyerC_Story />
        </DCArtboard>
      </DCSection>

      <DCSection id="post" title="Instagram Post · 1080 × 1350" subtitle="Same directions in feed-post crop — A and C">
        <DCArtboard id="a-post" label="A · Marquee" width={1080} height={1350}>
          <FlyerA_Post />
        </DCArtboard>
        <DCArtboard id="c-post" label="C · Billboard" width={1080} height={1350}>
          <FlyerC_Post />
        </DCArtboard>
      </DCSection>
    </DesignCanvas>
  );
}

window.DTMFlyers = {
  'a-story':  { Comp: FlyerA_Story, w: 1080, h: 1920, name: 'DTM_Marquee_1080x1920' },
  'b-story':  { Comp: FlyerB_Story, w: 1080, h: 1920, name: 'DTM_Editorial_1080x1920' },
  'c-story':  { Comp: FlyerC_Story, w: 1080, h: 1920, name: 'DTM_Billboard_1080x1920' },
  'a-post':   { Comp: FlyerA_Post,  w: 1080, h: 1350, name: 'DTM_Marquee_1080x1350' },
  'c-post':   { Comp: FlyerC_Post,  w: 1080, h: 1350, name: 'DTM_Billboard_1080x1350' },
};
const _rootEl = document.getElementById('root');
if (_rootEl && _rootEl.dataset.canvas !== '0') {
  ReactDOM.createRoot(_rootEl).render(<App />);
}
