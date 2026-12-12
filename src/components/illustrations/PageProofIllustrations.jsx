'use client';

import React from 'react';
import { cn } from '@/lib/utils.js';

/**
 * Custom PageProof geometric brand mark (shielded document + proof check)
 */
export function PageProofLogo({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="7" fill="#0A2540" />
      <path
        d="M8.5 7.5H16.5L20 11V20.5C20 21.0523 19.5523 21.5 19 21.5H8.5C7.94772 21.5 7.5 21.0523 7.5 20.5V8.5C7.5 7.94772 7.94772 7.5 8.5 7.5Z"
        fill="#FFFFFF"
      />
      <path d="M16.5 7.5V11H20" fill="#DCD9FF" />
      <path
        d="M10.5 15.2L12.7 17.4L17 13.1"
        stroke="#635BFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 1. Friendly website inspector examining a webpage with a magnifying glass
 */
export function InspectorMagnifierIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 260 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Inspector examining a webpage wireframe with a magnifying glass"
    >
      <defs>
        <linearGradient id="pp-lav-1" x1="0" y1="0" x2="260" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EEF0FF" />
          <stop offset="100%" stopColor="#E0F7FA" />
        </linearGradient>
      </defs>
      <rect x="16" y="18" width="228" height="164" rx="22" fill="url(#pp-lav-1)" />
      <circle cx="214" cy="44" r="14" fill="#DCD9FF" />
      <rect x="34" y="138" width="24" height="24" rx="6" fill="#CFFAFE" />

      {/* Webpage frame */}
      <rect x="44" y="40" width="136" height="106" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M44 58H180" stroke="#0A2540" strokeWidth="2" />
      <circle cx="55" cy="49" r="2.5" fill="#0A2540" />
      <circle cx="64" cy="49" r="2.5" fill="#DCD9FF" />
      <circle cx="73" cy="49" r="2.5" fill="#A5F3FC" />
      <rect x="56" y="70" width="66" height="10" rx="3" fill="#EEF0FF" stroke="#0A2540" strokeWidth="1.6" />
      <rect x="56" y="88" width="94" height="7" rx="3" fill="#E6EBF1" />
      <rect x="56" y="101" width="78" height="7" rx="3" fill="#E6EBF1" />
      <rect x="56" y="116" width="44" height="16" rx="5" fill="#635BFF" />

      {/* Hand-drawn character */}
      <circle cx="192" cy="84" r="16" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M179 79C182 69 201 69 205 79" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="187" cy="85" r="1.8" fill="#0A2540" />
      <circle cx="197" cy="85" r="1.8" fill="#0A2540" />
      <path d="M188 91C190.5 93.5 194 93.5 196.5 91" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M172 156C172 126 179 110 192 110C205 110 212 126 212 156"
        fill="#FFFFFF"
        stroke="#0A2540"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M178 124L146 112" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />

      {/* Magnifying glass */}
      <circle cx="136" cy="108" r="22" fill="#CFFAFE" fillOpacity="0.6" stroke="#0A2540" strokeWidth="2.4" />
      <path d="M128 108L133 113L144 102" stroke="#635BFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152 123L164 135" stroke="#0A2540" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 2. Character reviewing an accessibility checklist
 */
export function ChecklistCharacterIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 240 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character reviewing an accessibility checklist"
    >
      <rect x="14" y="14" width="212" height="152" rx="20" fill="#EEF0FF" />
      <circle cx="44" cy="46" r="12" fill="#CFFAFE" />
      <polygon points="204,34 218,56 190,56" fill="#DBEAFE" />

      {/* Checklist card */}
      <rect x="88" y="34" width="108" height="114" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <rect x="104" y="50" width="16" height="16" rx="4" fill="#DCD9FF" stroke="#0A2540" strokeWidth="1.6" />
      <path d="M108 58L111 61L116 55" stroke="#635BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 58H178" stroke="#0A2540" strokeWidth="2" strokeLinecap="round" />

      <rect x="104" y="78" width="16" height="16" rx="4" fill="#CFFAFE" stroke="#0A2540" strokeWidth="1.6" />
      <path d="M108 86L111 89L116 83" stroke="#0E9F6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 86H172" stroke="#0A2540" strokeWidth="2" strokeLinecap="round" />

      <rect x="104" y="106" width="16" height="16" rx="4" fill="#FFFFFF" stroke="#0A2540" strokeWidth="1.6" />
      <path d="M128 114H166" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />

      {/* Sketch character on left */}
      <circle cx="56" cy="74" r="15" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="52" cy="74" r="1.7" fill="#0A2540" />
      <circle cx="61" cy="74" r="1.7" fill="#0A2540" />
      <path d="M53 80C55 82 58 82 60 80" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M38 148C38 118 45 100 56 100C68 100 74 118 74 148" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M68 112L96 98" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 3. Character inspecting a website for accessibility issues
 */
export function ScanDetectiveIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character inspecting website elements for accessibility issues"
    >
      <rect x="12" y="14" width="216" height="142" rx="20" fill="#F0F7FF" />
      <circle cx="198" cy="126" r="18" fill="#DCD9FF" />
      <rect x="34" y="34" width="118" height="90" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <rect x="46" y="48" width="50" height="24" rx="5" fill="#CFFAFE" stroke="#0A2540" strokeWidth="1.6" />
      <path d="M46 84H136M46 96H118" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="106" y="48" width="32" height="24" rx="5" fill="#EEF0FF" stroke="#635BFF" strokeWidth="1.6" />

      {/* Character */}
      <circle cx="176" cy="68" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="171" cy="68" r="1.6" fill="#0A2540" />
      <circle cx="180" cy="68" r="1.6" fill="#0A2540" />
      <path d="M172 74H179" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M158 136C158 106 164 90 176 90C188 90 194 106 194 136" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M160 104L128 84" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 4. Character reviewing a detailed report on a clipboard
 */
export function ReportClipboardIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character reviewing a persisted accessibility report"
    >
      <rect x="14" y="14" width="212" height="142" rx="20" fill="#EEF0FF" />
      <circle cx="52" cy="124" r="16" fill="#CFFAFE" />

      {/* Clipboard */}
      <rect x="96" y="34" width="94" height="110" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <rect x="124" y="26" width="38" height="14" rx="5" fill="#DCD9FF" stroke="#0A2540" strokeWidth="1.8" />
      <rect x="110" y="54" width="26" height="16" rx="4" fill="#FEE2E2" stroke="#DC4C4C" strokeWidth="1.4" />
      <rect x="142" y="54" width="34" height="16" rx="4" fill="#D1FAE5" stroke="#0E9F6E" strokeWidth="1.4" />
      <path d="M110 86H176M110 99H168M110 112H154" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />

      {/* Character */}
      <circle cx="64" cy="64" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="60" cy="64" r="1.6" fill="#0A2540" />
      <circle cx="69" cy="64" r="1.6" fill="#0A2540" />
      <path d="M61 70C63 72 66 72 68 70" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M46 138C46 108 53 88 64 88C75 88 82 108 82 138" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M77 104L104 94" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 5. Character explaining detected accessibility violations & code fix
 */
export function ViolationExplainerIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character explaining an accessibility code fix"
    >
      <rect x="14" y="14" width="212" height="142" rx="20" fill="#F0F9FF" />
      <circle cx="194" cy="40" r="12" fill="#DCD9FF" />

      {/* Code board */}
      <rect x="86" y="34" width="114" height="86" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M102 56L95 62L102 68" stroke="#635BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M114 56L121 62L114 68" stroke="#635BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M132 62H184" stroke="#0A2540" strokeWidth="2" strokeLinecap="round" />
      <rect x="98" y="80" width="88" height="22" rx="5" fill="#EEF0FF" stroke="#635BFF" strokeWidth="1.5" />
      <path d="M108 91H168" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />

      {/* Character */}
      <circle cx="52" cy="70" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="48" cy="70" r="1.6" fill="#0A2540" />
      <circle cx="57" cy="70" r="1.6" fill="#0A2540" />
      <path d="M49 76C51 78 54 78 56 76" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 142C34 112 41 94 52 94C63 94 70 112 70 142" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M64 106L94 86" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 6. Character celebrating a successfully completed scan & single meter event
 */
export function ScanSuccessIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 220 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character celebrating a completed verified scan"
    >
      <rect x="12" y="12" width="196" height="126" rx="18" fill="#ECFDF5" />
      <circle cx="176" cy="40" r="12" fill="#CFFAFE" />
      <circle cx="42" cy="44" r="9" fill="#DCD9FF" />

      <circle cx="96" cy="54" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="92" cy="53" r="1.6" fill="#0A2540" />
      <circle cx="101" cy="53" r="1.6" fill="#0A2540" />
      <path d="M92 60C94.5 62.5 98.5 62.5 101 60" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M78 124C78 96 85 78 96 78C107 78 114 96 114 124" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M79 88L60 68" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M113 88L134 68" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />

      {/* Verified badge */}
      <circle cx="152" cy="76" r="22" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M142 76L149 83L162 70" stroke="#0E9F6E" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 7. Character guiding a new user through workspace onboarding
 */
export function OnboardingGuideIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Guide character helping set up a new workspace"
    >
      <rect x="12" y="12" width="216" height="136" rx="18" fill="#EEF0FF" />
      <rect x="114" y="34" width="90" height="62" rx="10" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <rect x="126" y="48" width="44" height="8" rx="3" fill="#DCD9FF" />
      <rect x="126" y="64" width="64" height="16" rx="5" fill="#635BFF" />
      <circle cx="188" cy="116" r="12" fill="#CFFAFE" />

      {/* Guide character */}
      <circle cx="64" cy="58" r="15" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="60" cy="58" r="1.6" fill="#0A2540" />
      <circle cx="69" cy="58" r="1.6" fill="#0A2540" />
      <path d="M60 65C62.5 67.5 66.5 67.5 69 65" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M46 134C46 102 53 84 64 84C75 84 82 102 82 134" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M80 98L114 78" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 8. Character examining a failed scan or warning (zero charge)
 */
export function ScanWarningIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 220 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-full h-auto', className)}
      role="img"
      aria-label="Character inspecting a failed scan warning"
    >
      <rect x="12" y="12" width="196" height="126" rx="18" fill="#FEF2F2" />
      <circle cx="44" cy="38" r="10" fill="#FDE68A" />

      {/* Warning sign */}
      <path
        d="M150 40L184 98H116L150 40Z"
        fill="#FFFFFF"
        stroke="#0A2540"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M150 62V77" stroke="#DC4C4C" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="150" cy="86" r="2" fill="#DC4C4C" />

      {/* Character */}
      <circle cx="72" cy="58" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <circle cx="68" cy="58" r="1.6" fill="#0A2540" />
      <circle cx="77" cy="58" r="1.6" fill="#0A2540" />
      <path d="M68 65H76" stroke="#0A2540" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M54 126C54 96 61 80 72 80C83 80 90 96 90 126" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.2" />
      <path d="M86 96L122 86" stroke="#0A2540" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
