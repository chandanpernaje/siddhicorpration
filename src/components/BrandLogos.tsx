import React from 'react';
import { BrandId } from '../types/catalog';

export const SiddhiLogo: React.FC<{
  className?: string;
  compact?: boolean;
  variant?: 'header' | 'footer';
}> = ({ className = 'h-9', variant = 'header' }) => (
  <img
    src={
      variant === 'footer'
        ? '/assets/aistudio/image1_de10b86c.png'
        : '/assets/aistudio/siddhi_logo_de10b86c.png'
    }
    alt="Siddhi Kabel Corporation Private Limited"
    className={`w-auto object-contain block ${className}`}
  />
);

const BRAND_LOGO_SRC: Record<Exclude<BrandId, 'allied'>, { src: string; alt: string }> = {
  lapp: {
    src: '/assets/aistudio/lapp_clean_9370d711.png',
    alt: 'LAPP',
  },
  eaton: {
    src: '/assets/aistudio/eaton_clean_09cd2dec.png',
    alt: 'EATON',
  },
  partex: {
    src: '/assets/aistudio/partex_clean_5dc51dac.png',
    alt: 'PARTEX',
  },
  mennekes: {
    src: '/assets/aistudio/mennekes_clean_d360ca0e.png',
    alt: 'MENNEKES',
  },
};

export const BrandLogoMark: React.FC<{
  brand: BrandId;
  className?: string;
  inverted?: boolean;
  variant?: 'default' | 'footer';
}> = ({ brand, className = 'h-5 w-auto', inverted = false, variant = 'default' }) => {
  if (brand === 'allied') {
    if (variant === 'footer') {
      return (
        <svg
          viewBox="0 0 90 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="ALLIED"
        >
          <polygon points="9,2 17,6.5 17,15.5 9,20 1,15.5 1,6.5" fill="#7E22CE" />
          <path
            d="M5.5 15l3.5-8 3.5 8m-5.5-2.5h4"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="21"
            y="16.5"
            fill="#C084FC"
            fontFamily="system-ui, sans-serif"
            fontWeight="800"
            fontSize="12.5"
            letterSpacing="0.8"
          >
            ALLIED
          </text>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 165 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="ALLIED SERVICES"
      >
        <path d="M10 2L4 12h5.5L8 22l7.5-11H10l0-9z" fill="#7E22CE" />
        <text
          x="20"
          y="17"
          fill={inverted ? '#C084FC' : '#7E22CE'}
          fontFamily="'Plus Jakarta Sans', Inter, system-ui, sans-serif"
          fontWeight="900"
          fontSize="13.5"
          letterSpacing="0.6"
        >
          ALLIED
        </text>
        <text
          x="76"
          y="17"
          fill={inverted ? '#CBD5E1' : '#334155'}
          fontFamily="'Plus Jakarta Sans', Inter, system-ui, sans-serif"
          fontWeight="700"
          fontSize="12"
          letterSpacing="0.5"
        >
          SERVICES
        </text>
      </svg>
    );
  }

  const logo = BRAND_LOGO_SRC[brand];
  return (
    <img
      src={logo.src}
      alt={logo.alt}
      className={`w-auto object-contain block mix-blend-multiply ${className}`}
    />
  );
};
