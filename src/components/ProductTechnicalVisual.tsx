import React from 'react';
import { ProductVisualParams } from '../types/catalog';

interface Props {
  visual: ProductVisualParams;
  partNo: string;
  size?: 'thumb' | 'card' | 'detail';
  viewMode?: 'isometric' | 'cross-section';
}

export const ProductTechnicalVisual: React.FC<Props> = ({
  visual,
  partNo,
  size = 'card',
  viewMode = 'isometric',
}) => {
  const isThumb = size === 'thumb';
  const { kind, primaryColor, secondaryColor = '#CBD5E1', accentColor = '#16A34A', cores = 3, poles = 3, label, voltageBadge } = visual;

  const renderArtwork = () => {
    // 1. Single-core wire coil & stripped copper end (ÖLFLEX UNIPLUS)
    if (kind === 'cable-single') {
      if (viewMode === 'cross-section') {
        return (
          <g>
            <circle cx="140" cy="95" r="56" fill={primaryColor} />
            <circle cx="140" cy="95" r="46" fill="#FFFFFF" opacity="0.18" />
            <circle cx="140" cy="95" r="32" fill="#B45309" />
            {/* Class 5 fine bare copper strands */}
            {[
              [0, 0], [12, 0], [-12, 0], [6, 10], [-6, 10], [6, -10], [-6, -10],
              [22, 0], [-22, 0], [11, 19], [-11, 19], [11, -19], [-11, -19],
              [20, 11], [-20, 11], [20, -11], [-20, -11],
            ].map(([dx, dy], idx) => (
              <circle key={idx} cx={140 + dx} cy={95 + dy} r="4.3" fill="#F59E0B" stroke="#78350F" strokeWidth="0.9" />
            ))}
          </g>
        );
      }
      return (
        <g>
          {/* Coiled wire loops */}
          <ellipse cx="115" cy="100" rx="56" ry="38" fill="none" stroke={primaryColor} strokeWidth="14" opacity="0.92" />
          <ellipse cx="115" cy="94" rx="56" ry="38" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.22" />
          <ellipse cx="115" cy="86" rx="52" ry="34" fill="none" stroke={primaryColor} strokeWidth="12" />
          <ellipse cx="115" cy="74" rx="48" ry="30" fill="none" stroke={primaryColor} strokeWidth="11" />
          {/* Stripped copper tail extending right */}
          <path d="M162 96 L216 96" stroke={primaryColor} strokeWidth="11" strokeLinecap="round" />
          <path d="M216 96 L246 96" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
          <path d="M218 93 L244 92 M218 99 L244 100" stroke="#FBBF24" strokeWidth="1.5" />
          {/* Coil tie straps */}
          <rect x="61" y="72" width="12" height="44" rx="2" fill="#0F172A" opacity="0.85" />
          <rect x="155" y="64" width="12" height="40" rx="2" fill="#0F172A" opacity="0.85" />
        </g>
      );
    }

    // 2. Multi-core control cable (ÖLFLEX 100 I / CLASSIC 110)
    if (kind === 'cable-multicore' || kind === 'cable-shielded' || kind === 'cable-armoured') {
      const coreColors =
        cores === 2
          ? ['#2563EB', '#92400E']
          : cores === 3
          ? ['#1E293B', '#2563EB', '#16A34A']
          : cores === 5
          ? ['#FFFFFF', '#92400E', '#16A34A', '#EAB308', '#64748B']
          : ['#1E293B', '#92400E', '#64748B', '#16A34A'];

      if (viewMode === 'cross-section') {
        const radius = cores <= 2 ? 18 : 22;
        return (
          <g>
            {/* Outer sheath */}
            <circle cx="140" cy="95" r="62" fill={primaryColor} />
            {kind === 'cable-armoured' && (
              <circle cx="140" cy="95" r="52" fill="none" stroke="#CBD5E1" strokeWidth="7" strokeDasharray="8 3" />
            )}
            {kind === 'cable-shielded' && (
              <circle cx="140" cy="95" r="52" fill="none" stroke="#F59E0B" strokeWidth="5" strokeDasharray="4 2" />
            )}
            <circle cx="140" cy="95" r="46" fill="#E2E8F0" />
            {coreColors.map((col, i) => {
              const angle = (i / coreColors.length) * Math.PI * 2 - Math.PI / 2;
              const cx = 140 + Math.cos(angle) * radius;
              const cy = 95 + Math.sin(angle) * radius;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={cores >= 5 ? 12 : 15} fill={col} stroke="#334155" strokeWidth="1.2" />
                  <circle cx={cx} cy={cy} r={cores >= 5 ? 6 : 8} fill="#D97706" />
                </g>
              );
            })}
          </g>
        );
      }

      return (
        <g>
          {/* Main cable body */}
          <rect x="26" y="70" width="128" height="46" rx="8" fill={primaryColor} />
          <rect x="26" y="75" width="128" height="8" fill="#FFFFFF" opacity="0.16" />
          {/* Sheath print */}
          <text x="40" y="98" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" fontWeight="700" opacity="0.85">
            {label || partNo}
          </text>
          {/* Shield / Armour collar */}
          {kind === 'cable-shielded' && (
            <g>
              <rect x="150" y="74" width="28" height="38" fill="#CBD5E1" />
              <path d="M152 74 L176 112 M162 74 L178 99 M150 86 L166 112 M176 74 L152 112 M166 74 L150 99 M178 86 L162 112" stroke="#92400E" strokeWidth="1.4" opacity="0.7" />
            </g>
          )}
          {kind === 'cable-armoured' && (
            <g>
              <rect x="150" y="73" width="30" height="40" fill="#94A3B8" />
              {[0, 7, 14, 21].map((x) => (
                <line key={x} x1={154 + x} y1="73" x2={160 + x} y2="113" stroke="#E2E8F0" strokeWidth="3.5" />
              ))}
            </g>
          )}
          {/* Individual exposed cores */}
          {coreColors.map((col, idx) => {
            const startX = kind === 'cable-multicore' ? 152 : 178;
            const spread = (idx - (coreColors.length - 1) / 2) * 14;
            const y2 = 93 + spread;
            return (
              <g key={idx}>
                <path
                  d={`M ${startX} ${84 + idx * (20 / Math.max(1, coreColors.length - 1))} C ${startX + 20} ${84 + idx * 4}, ${startX + 26} ${y2}, ${startX + 54} ${y2}`}
                  stroke={col}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                />
                <line x1={startX + 54} y1={y2} x2={startX + 68} y2={y2} stroke="#D97706" strokeWidth="4.5" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      );
    }

    // 3. Industrial Ethernet Cable (ETHERLINE Cat.6 / PROFINET)
    if (kind === 'cable-ethernet') {
      return (
        <g>
          <rect x="28" y="72" width="120" height="42" rx="8" fill={primaryColor} />
          <rect x="28" y="76" width="120" height="7" fill="#FFFFFF" opacity="0.2" />
          <text x="40" y="97" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            {label || 'ETHERLINE'}
          </text>
          {/* Central cross-separator */}
          <rect x="148" y="88" width="22" height="10" fill="#E2E8F0" />
          {/* Twisted pairs */}
          {[
            { y: 74, c1: '#EA580C', c2: '#FDBA74' },
            { y: 86, c1: '#2563EB', c2: '#93C5FD' },
            { y: 98, c1: '#16A34A', c2: '#86EFAC' },
            { y: 110, c1: '#92400E', c2: '#FDE68A' },
          ].map((pair, i) => (
            <g key={i}>
              <path
                d={`M150 ${pair.y} Q172 ${pair.y - 6}, 190 ${pair.y} T228 ${pair.y}`}
                stroke={pair.c1}
                strokeWidth="4.5"
                fill="none"
              />
              <path
                d={`M150 ${pair.y + 3} Q172 ${pair.y + 9}, 190 ${pair.y + 3} T228 ${pair.y + 3}`}
                stroke={pair.c2}
                strokeWidth="3.2"
                fill="none"
                strokeDasharray="6 4"
              />
            </g>
          ))}
        </g>
      );
    }

    // 4. Cable Gland (SKINTOP ST-M / MS-M)
    if (kind === 'cable-gland') {
      return (
        <g>
          {/* Metric Threaded Shaft */}
          <rect x="52" y="75" width="44" height="40" rx="2" fill={secondaryColor} />
          {[0, 7, 14, 21, 28, 35].map((dx) => (
            <line key={dx} x1={58 + dx} y1="75" x2={58 + dx} y2="115" stroke="#1E293B" strokeWidth="1.6" opacity="0.45" />
          ))}
          {/* O-Ring */}
          <rect x="94" y="71" width="6" height="48" rx="3" fill="#0F172A" />
          {/* Hex Body */}
          <polygon points="100,62 140,62 148,74 148,116 140,128 100,128" fill={primaryColor} stroke="#334155" strokeWidth="1.8" />
          <line x1="100" y1="82" x2="148" y2="82" stroke="#FFFFFF" strokeWidth="2" opacity="0.4" />
          <line x1="100" y1="108" x2="148" y2="108" stroke="#334155" strokeWidth="1.5" opacity="0.3" />
          {/* Dome Cap Nut */}
          <path d="M148 68 L194 68 Q210 68 214 82 L214 108 Q210 122 194 122 L148 122 Z" fill={primaryColor} stroke="#334155" strokeWidth="1.8" />
          {/* Sealing Lip */}
          <rect x="214" y="80" width="14" height="30" rx="4" fill="#1E293B" />
          <text x="108" y="99" fill="#0F172A" fontSize="9" fontFamily="monospace" fontWeight="700">
            IP68
          </text>
        </g>
      );
    }

    // 5. Switchgear MCB / SPD
    if (kind === 'switchgear-mcb' || kind === 'switchgear-spd') {
      const count = poles || 3;
      const w = 34;
      const totalW = count * w;
      const startX = 140 - totalW / 2;
      return (
        <g>
          {/* DIN rail behind */}
          <rect x="34" y="84" width="212" height="22" rx="2" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.2" />
          {/* Breaker body */}
          <rect x={startX} y="34" width={totalW} height="122" rx="5" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          {Array.from({ length: count }).map((_, i) => {
            const x = startX + i * w;
            return (
              <g key={i}>
                {i > 0 && <line x1={x} y1="34" x2={x} y2="156" stroke="#CBD5E1" strokeWidth="1.2" />}
                {/* Top & bottom terminal screws */}
                <circle cx={x + w / 2} cy="48" r="6" fill="#94A3B8" stroke="#475569" strokeWidth="1.2" />
                <line x1={x + w / 2 - 4} y1="48" x2={x + w / 2 + 4} y2="48" stroke="#334155" strokeWidth="1.5" />
                <circle cx={x + w / 2} cy="142" r="6" fill="#94A3B8" stroke="#475569" strokeWidth="1.2" />
                {/* Status flag */}
                <rect
                  x={x + 9}
                  y="74"
                  width="16"
                  height="8"
                  rx="1.5"
                  fill={kind === 'switchgear-spd' ? '#10B981' : i === 0 ? '#16A34A' : '#16A34A'}
                />
              </g>
            );
          })}
          {/* Brand bar */}
          <rect x={startX + 4} y="58" width={totalW - 8} height="12" rx="2" fill="#005EB8" />
          <text x="140" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="sans-serif" fontWeight="800">
            EATON
          </text>
          {/* Joined toggle handle or SPD cartridges */}
          {kind === 'switchgear-mcb' ? (
            <rect x={startX + 6} y="88" width={totalW - 12} height="22" rx="4" fill="#1E293B" />
          ) : (
            <rect x={startX + 6} y="90" width={totalW - 12} height="34" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
          )}
          <text x="140" y="128" textAnchor="middle" fill="#334155" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            {label}
          </text>
        </g>
      );
    }

    // 6. MCCB / Contactor
    if (kind === 'switchgear-mccb' || kind === 'switchgear-contactor') {
      return (
        <g>
          <rect x="78" y="28" width="124" height="134" rx="7" fill={primaryColor} stroke="#0F172A" strokeWidth="2" />
          {/* 3-phase terminal bus lugs */}
          {[98, 140, 182].map((cx) => (
            <g key={cx}>
              <rect x={cx - 10} y="18" width="20" height="14" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
              <rect x={cx - 10} y="158" width="20" height="14" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
              <circle cx={cx} cy="44" r="7" fill="#94A3B8" />
              <circle cx={cx} cy="146" r="7" fill="#94A3B8" />
            </g>
          ))}
          {/* Front label & trip toggle */}
          <rect x="90" y="60" width="100" height="20" rx="3" fill="#005EB8" />
          <text x="140" y="73" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">
            EATON {label}
          </text>
          <rect x="116" y="88" width="48" height="36" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="128" y="96" width="24" height="18" rx="3" fill={accentColor} />
          {/* Trip dial */}
          <circle cx="178" cy="112" r="9" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
          <line x1="178" y1="112" x2="183" y2="107" stroke="#C9252C" strokeWidth="2" />
        </g>
      );
    }

    // 7. Bussmann Industrial Fuse
    if (kind === 'switchgear-fuse') {
      return (
        <g>
          {/* Blade / Ferrule contacts */}
          <rect x="44" y="82" width="38" height="26" rx="3" fill={secondaryColor} stroke="#78350F" strokeWidth="1.4" />
          <rect x="198" y="82" width="38" height="26" rx="3" fill={secondaryColor} stroke="#78350F" strokeWidth="1.4" />
          {/* Ceramic Square / Cylindrical Body */}
          <rect x="80" y="58" width="120" height="74" rx="6" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
          <rect x="86" y="66" width="108" height="14" rx="2" fill="#005EB8" />
          <text x="140" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800">
            EATON BUSSMANN
          </text>
          <text x="140" y="101" textAnchor="middle" fill="#0F172A" fontSize="11" fontFamily="monospace" fontWeight="700">
            {label}
          </text>
          <text x="140" y="118" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="monospace">
            {partNo} · 200kA
          </text>
          {/* Top trip indicator button */}
          <rect x="132" y="50" width="16" height="8" rx="2" fill={accentColor} />
        </g>
      );
    }

    // 8. Online UPS Tower
    if (kind === 'switchgear-ups') {
      return (
        <g>
          <rect x="92" y="24" width="96" height="142" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <rect x="102" y="34" width="76" height="32" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
          <rect x="110" y="42" width="46" height="16" rx="2" fill="#0284C7" />
          <text x="133" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            230V OK
          </text>
          <circle cx="168" cy="50" r="4" fill="#10B981" />
          {/* Ventilation louvers */}
          {[78, 86, 94, 102, 110, 118, 126, 134].map((y) => (
            <line key={y} x1="104" y1={y} x2="176" y2={y} stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          <text x="140" y="156" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="800">
            EATON 9E UPS
          </text>
        </g>
      );
    }

    // 9. Partex Wire Markers & Sleeves
    if (kind === 'partex-markers') {
      const chars = (label || 'L123').split(' ').slice(0, 4);
      const displayBlocks = chars.length >= 2 ? chars : ['P', 'L', 'C', '1'];
      return (
        <g>
          {/* Conductor running through markers */}
          <line x1="28" y1="95" x2="252" y2="95" stroke="#1E293B" strokeWidth="14" strokeLinecap="round" />
          <line x1="28" y1="95" x2="252" y2="95" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          {/* Yellow interlocking marker sleeves */}
          {displayBlocks.map((ch, idx) => {
            const x = 62 + idx * 40;
            return (
              <g key={idx}>
                <rect x={x} y="66" width="36" height="58" rx="5" fill={primaryColor} stroke="#A16207" strokeWidth="1.8" />
                <text
                  x={x + 18}
                  y="102"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize={ch.length > 2 ? '9.5' : '18'}
                  fontFamily="monospace"
                  fontWeight="800"
                >
                  {ch}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    // 10. Partex Metal Tag
    if (kind === 'partex-metal-tag') {
      return (
        <g>
          <rect x="44" y="68" width="192" height="54" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <rect x="52" y="75" width="176" height="40" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          {/* Tie slots */}
          <rect x="56" y="84" width="8" height="22" rx="2" fill="#334155" />
          <rect x="216" y="84" width="8" height="22" rx="2" fill="#334155" />
          <text x="140" y="100" textAnchor="middle" fill="#1E293B" fontSize="14" fontFamily="monospace" fontWeight="800" letterSpacing="1.5">
            {label || 'AISI 316L'}
          </text>
        </g>
      );
    }

    // 11. Partex Industrial Printer
    if (kind === 'partex-printer') {
      return (
        <g>
          <rect x="56" y="42" width="168" height="106" rx="10" fill={primaryColor} stroke="#0F172A" strokeWidth="2" />
          <rect x="56" y="42" width="168" height="16" rx="6" fill={secondaryColor} />
          {/* LCD screen */}
          <rect x="74" y="68" width="90" height="32" rx="4" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
          <text x="119" y="88" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="700">
            300 DPI READY
          </text>
          {/* Output yellow sleeve feeding out */}
          <rect x="180" y="74" width="60" height="16" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="1.2" />
          <text x="210" y="85" textAnchor="middle" fill="#0F172A" fontSize="8" fontFamily="monospace" fontWeight="700">
            X1:01
          </text>
          {/* Keypad grid */}
          {[0, 1, 2, 3, 4, 5].map((c) => (
            <g key={c}>
              <rect x={74 + c * 22} y="110" width="16" height="10" rx="2" fill="#475569" />
              <rect x={74 + c * 22} y="126" width="16" height="10" rx="2" fill="#475569" />
            </g>
          ))}
        </g>
      );
    }

    // 12. Partex Cable Ties
    if (kind === 'partex-ties') {
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0, ${i * 18})`}>
              <rect x="46" y="54" width="16" height="14" rx="2" fill="#0F172A" />
              <rect x="62" y="58" width="166" height="6" rx="2" fill="#1E293B" />
              <polygon points="228,58 242,61 228,64" fill="#1E293B" />
            </g>
          ))}
          <rect x="114" y="48" width="52" height="82" rx="4" fill="#FACC15" opacity="0.95" stroke="#A16207" strokeWidth="1.5" />
          <text x="140" y="92" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="900">
            PARTEX
          </text>
          <text x="140" y="105" textAnchor="middle" fill="#0F172A" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            PA6.6 UV
          </text>
        </g>
      );
    }

    // 13. Mennekes CEE Plug / Coupler
    if (kind === 'mennekes-plug') {
      return (
        <g>
          {/* Rear cable gland */}
          <rect x="34" y="78" width="32" height="34" rx="5" fill="#1E293B" />
          {/* Ergonomic grip body */}
          <path d="M64 68 L138 58 L138 132 L64 122 Z" fill={secondaryColor} stroke="#0F172A" strokeWidth="1.8" />
          {/* Grip ribs */}
          {[76, 90, 104, 118].map((x) => (
            <line key={x} x1={x} y1="70" x2={x} y2="120" stroke="#94A3B8" strokeWidth="2.5" opacity="0.45" />
          ))}
          {/* Colored CEE collar */}
          <rect x="138" y="52" width="56" height="86" rx="8" fill={primaryColor} stroke="#0F172A" strokeWidth="1.8" />
          {/* Bayonet ring */}
          <rect x="188" y="48" width="14" height="94" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
          {/* Brass contact pins */}
          {[68, 84, 100, 116].slice(0, Math.min(4, poles)).map((y, idx) => (
            <rect key={idx} x="202" y={y} width="26" height="7" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          ))}
          <text x="165" y="99" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
            {voltageBadge || 'CEE'}
          </text>
        </g>
      );
    }

    // 14. Mennekes Wall Socket
    if (kind === 'mennekes-socket') {
      return (
        <g>
          {/* Wall box */}
          <rect x="74" y="34" width="132" height="122" rx="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          {/* Top gland entry */}
          <rect x="128" y="20" width="24" height="16" rx="3" fill="#475569" />
          {/* Circular socket face & red hinged cap */}
          <circle cx="140" cy="100" r="42" fill={primaryColor} stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="140" cy="100" r="28" fill="#FFFFFF" opacity="0.16" />
          <text x="140" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">
            MENNEKES
          </text>
          <text x="140" y="112" textAnchor="middle" fill="#FEE2E2" fontSize="9" fontFamily="monospace" fontWeight="700">
            {voltageBadge || '32A 5P'}
          </text>
        </g>
      );
    }

    // 15. Mennekes AMAXX Enclosure
    if (kind === 'mennekes-amaxx') {
      return (
        <g>
          {/* Enclosure shell */}
          <rect x="76" y="20" width="128" height="150" rx="8" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          {/* Top DIN MCB smoked window */}
          <rect x="88" y="30" width="104" height="42" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
          {[98, 114, 130, 146, 162].map((x) => (
            <rect key={x} x={x} y="38" width="12" height="26" rx="1.5" fill="#F8FAFC" />
          ))}
          {/* 3-phase 32A red receptacle */}
          <circle cx="112" cy="118" r="24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.6" />
          <text x="112" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800">
            32A
          </text>
          {/* Two 16A blue receptacles */}
          <circle cx="168" cy="102" r="16" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.4" />
          <text x="168" y="105" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800">
            16A
          </text>
          <circle cx="168" cy="140" r="16" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.4" />
          <text x="168" y="143" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800">
            16A
          </text>
        </g>
      );
    }

    // 16. Allied Earthing Electrode
    if (kind === 'allied-earthing') {
      return (
        <g>
          {/* Copper-bonded rod */}
          <rect x="78" y="34" width="18" height="122" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          <rect x="82" y="34" width="5" height="122" fill="#F59E0B" opacity="0.55" />
          {/* Brass terminal clamp */}
          <rect x="70" y="42" width="34" height="14" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.4" />
          {/* Backfill compound bag */}
          <rect x="122" y="64" width="90" height="92" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
          <rect x="132" y="82" width="70" height="22" rx="3" fill="#16A34A" />
          <text x="167" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800">
            BACKFILL 25KG
          </text>
          <text x="167" y="124" textAnchor="middle" fill="#334155" fontSize="9" fontFamily="monospace" fontWeight="700">
            250µm Cu
          </text>
        </g>
      );
    }

    // 17. Allied Perforated Cable Tray
    if (kind === 'allied-tray') {
      return (
        <g>
          <polygon points="34,116 94,64 246,64 186,116" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <polygon points="34,116 186,116 186,134 34,134" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <polygon points="186,116 246,64 246,82 186,134" fill="#64748B" stroke="#475569" strokeWidth="2" />
          {/* Ventilation slots */}
          {[76, 108, 140, 172].map((x) => (
            <g key={x}>
              <rect x={x} y="78" width="18" height="6" rx="2" fill="#475569" transform="skewX(-40)" />
              <rect x={x + 12} y="94" width="18" height="6" rx="2" fill="#475569" transform="skewX(-40)" />
            </g>
          ))}
        </g>
      );
    }

    // 18. Allied Hydraulic Crimping Tool
    if (kind === 'allied-tool') {
      return (
        <g>
          {/* C-Head Jaw */}
          <path d="M58 64 L106 64 L106 118 L58 118 L58 102 L86 102 L86 80 L58 80 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          {/* Hydraulic cylinder */}
          <rect x="106" y="72" width="60" height="38" rx="4" fill="#C9252C" stroke="#7F1D1D" strokeWidth="1.8" />
          {/* Dual handles */}
          <path d="M166 78 L236 52 L242 66 L166 90 Z" fill="#1E293B" />
          <path d="M166 102 L236 128 L242 114 L166 90 Z" fill="#C9252C" />
          <text x="136" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
            12T
          </text>
        </g>
      );
    }

    // 19. Allied Copper Lug
    if (kind === 'allied-lug') {
      return (
        <g>
          {/* Barrel */}
          <rect x="64" y="74" width="84" height="42" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          {/* Inspection peep hole */}
          <circle cx="132" cy="95" r="5" fill="#1E293B" />
          {/* Palm */}
          <path d="M148 76 L204 70 Q222 70 222 95 Q222 120 204 120 L148 114 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          {/* M8 bolt hole */}
          <circle cx="192" cy="95" r="13" fill="#FAF8F5" stroke="#475569" strokeWidth="2" />
          <text x="96" y="99" textAnchor="middle" fill="#1E293B" fontSize="9.5" fontFamily="monospace" fontWeight="700">
            16-8
          </text>
        </g>
      );
    }

    // 20. Panel Cooling Fan
    if (kind === 'allied-fan') {
      return (
        <g>
          <rect x="74" y="28" width="132" height="132" rx="10" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <circle cx="140" cy="94" r="46" fill="#1E293B" />
          {/* Blades */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M140 94 Q158 64 176 78 Q166 98 140 94"
              fill="#64748B"
              transform={`rotate(${deg} 140 94)`}
            />
          ))}
          <circle cx="140" cy="94" r="14" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
          {/* Louver lines */}
          {[48, 66, 84, 102, 120, 138].map((y) => (
            <line key={y} x1="84" y1={y} x2="196" y2={y} stroke="#CBD5E1" strokeWidth="2" opacity="0.55" />
          ))}
        </g>
      );
    }

    // 21. DIN Rail
    return (
      <g>
        <rect x="34" y="72" width="212" height="46" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
        <rect x="34" y="82" width="212" height="26" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
        {[52, 86, 120, 154, 188, 222].map((x) => (
          <rect key={x} x={x} y="90" width="18" height="10" rx="5" fill="#475569" />
        ))}
      </g>
    );
  };

  if (isThumb) {
    return (
      <svg
        viewBox="0 0 280 190"
        className="w-full h-full object-contain bg-slate-50 rounded"
        aria-hidden="true"
      >
        {renderArtwork()}
      </svg>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#F4F6F9] overflow-hidden select-none">
      {/* Subtle precision engineering grid */}
      <svg
        viewBox="0 0 280 190"
        className="w-full h-full"
        role="img"
        aria-label={`Technical illustration for part ${partNo}`}
      >
        <defs>
          <pattern id={`grid-${partNo.replace(/[^a-zA-Z0-9]/g, '')}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CBD5E1" strokeWidth="0.5" opacity="0.45" />
          </pattern>
        </defs>
        <rect width="280" height="190" fill={`url(#grid-${partNo.replace(/[^a-zA-Z0-9]/g, '')})`} />
        {renderArtwork()}
        {/* Bottom right technical spec reference */}
        {size === 'detail' && (
          <text
            x="266"
            y="178"
            textAnchor="end"
            fill="#64748B"
            fontSize="9"
            fontFamily="'IBM Plex Mono', monospace"
            fontWeight="600"
          >
            PART NO: {partNo}
          </text>
        )}
      </svg>
    </div>
  );
};
