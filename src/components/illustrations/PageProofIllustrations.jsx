'use client';

import React from 'react';
import { cn } from '@/lib/utils.js';

/**
 * Custom PageProof geometric brand mark (light pastel lavender + thin charcoal outline)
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
      <rect width="28" height="28" rx="7" fill="#F0EEFF" stroke="#DFDBFE" strokeWidth="1" />
      <path
        d="M8.5 7.5H16L19.5 11V20C19.5 20.5523 19.0523 21 18.5 21H8.5C7.94772 21 7.5 20.5523 7.5 20V8.5C7.5 7.94772 7.94772 7.5 8.5 7.5Z"
        fill="#FFFFFF"
        stroke="#384152"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M16 7.5V11H19.5" fill="#EAF8F8" stroke="#384152" strokeWidth="1.3" strokeLinejoin="round" />
      <path
        d="M10.6 15.2L12.7 17.3L16.8 13.2"
        stroke="#8B83F6"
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
        <linearGradient id="pp-soft-bg-1" x1="0" y1="0" x2="260" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0EEFF" />
          <stop offset="100%" stopColor="#EAF8F8" />
        </linearGradient>
      </defs>
      <rect x="16" y="18" width="228" height="164" rx="20" fill="url(#pp-soft-bg-1)" />
      <circle cx="214" cy="44" r="13" fill="#EEF6FF" />
      <rect x="34" y="138" width="22" height="22" rx="6" fill="#EAF8F8" stroke="#D5EEEE" strokeWidth="1" />

      {/* Webpage frame */}
      <rect x="44" y="40" width="136" height="106" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M44 58H180" stroke="#384152" strokeWidth="1.6" />
      <circle cx="55" cy="49" r="2.3" fill="#384152" />
      <circle cx="64" cy="49" r="2.3" fill="#8B83F6" />
      <circle cx="73" cy="49" r="2.3" fill="#A5E5E5" />
      <rect x="56" y="70" width="66" height="10" rx="3" fill="#F0EEFF" stroke="#384152" strokeWidth="1.4" />
      <rect x="56" y="88" width="94" height="7" rx="3" fill="#E9EAF1" />
      <rect x="56" y="101" width="78" height="7" rx="3" fill="#E9EAF1" />
      <rect x="56" y="116" width="44" height="15" rx="4" fill="#8B83F6" />

      {/* Hand-drawn character */}
      <circle cx="192" cy="84" r="15.5" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M179 79C182 69 201 69 205 79" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="187" cy="85" r="1.7" fill="#384152" />
      <circle cx="197" cy="85" r="1.7" fill="#384152" />
      <path d="M188 91C190.5 93 194 93 196.5 91" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M172 156C172 126 179 110 192 110C205 110 212 126 212 156"
        fill="#FFFFFF"
        stroke="#384152"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d="M178 124L146 112" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />

      {/* Magnifying glass */}
      <circle cx="136" cy="108" r="21" fill="#EAF8F8" fillOpacity="0.85" stroke="#384152" strokeWidth="2.1" />
      <path d="M128 108L133 113L144 102" stroke="#8B83F6" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152 123L164 135" stroke="#384152" strokeWidth="2.6" strokeLinecap="round" />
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
      <rect x="14" y="14" width="212" height="152" rx="18" fill="#F0EEFF" />
      <circle cx="44" cy="46" r="11" fill="#EAF8F8" />
      <polygon points="204,34 218,56 190,56" fill="#EEF6FF" />

      {/* Checklist card */}
      <rect x="88" y="34" width="108" height="114" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <rect x="104" y="50" width="16" height="16" rx="4" fill="#F0EEFF" stroke="#384152" strokeWidth="1.4" />
      <path d="M108 58L111 61L116 55" stroke="#8B83F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 58H178" stroke="#384152" strokeWidth="1.8" strokeLinecap="round" />

      <rect x="104" y="78" width="16" height="16" rx="4" fill="#DFF4E8" stroke="#384152" strokeWidth="1.4" />
      <path d="M108 86L111 89L116 83" stroke="#1F5E3B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 86H172" stroke="#384152" strokeWidth="1.8" strokeLinecap="round" />

      <rect x="104" y="106" width="16" height="16" rx="4" fill="#FFFFFF" stroke="#384152" strokeWidth="1.4" />
      <path d="M128 114H166" stroke="#9AA3B2" strokeWidth="1.8" strokeLinecap="round" />

      {/* Sketch character on left */}
      <circle cx="56" cy="74" r="14.5" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="52" cy="74" r="1.6" fill="#384152" />
      <circle cx="61" cy="74" r="1.6" fill="#384152" />
      <path d="M53 80C55 82 58 82 60 80" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M38 148C38 118 45 100 56 100C68 100 74 118 74 148" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M68 112L96 98" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="12" y="14" width="216" height="142" rx="18" fill="#EEF6FF" />
      <circle cx="198" cy="126" r="16" fill="#F0EEFF" />
      <rect x="34" y="34" width="118" height="90" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <rect x="46" y="48" width="50" height="24" rx="5" fill="#EAF8F8" stroke="#384152" strokeWidth="1.4" />
      <path d="M46 84H136M46 96H118" stroke="#384152" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="106" y="48" width="32" height="24" rx="5" fill="#F0EEFF" stroke="#8B83F6" strokeWidth="1.5" />

      {/* Character */}
      <circle cx="176" cy="68" r="14" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="171" cy="68" r="1.6" fill="#384152" />
      <circle cx="180" cy="68" r="1.6" fill="#384152" />
      <path d="M172 74H179" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M158 136C158 106 164 90 176 90C188 90 194 106 194 136" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M160 104L128 84" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="14" y="14" width="212" height="142" rx="18" fill="#F0EEFF" />
      <circle cx="52" cy="124" r="15" fill="#EAF8F8" />

      {/* Clipboard */}
      <rect x="96" y="34" width="94" height="110" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <rect x="124" y="26" width="38" height="14" rx="5" fill="#EEF6FF" stroke="#384152" strokeWidth="1.6" />
      <rect x="110" y="54" width="26" height="16" rx="4" fill="#FCE8E8" stroke="#8F2D2D" strokeWidth="1.2" />
      <rect x="142" y="54" width="34" height="16" rx="4" fill="#DFF4E8" stroke="#1F5E3B" strokeWidth="1.2" />
      <path d="M110 86H176M110 99H168M110 112H154" stroke="#384152" strokeWidth="1.7" strokeLinecap="round" />

      {/* Character */}
      <circle cx="64" cy="64" r="14" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="60" cy="64" r="1.6" fill="#384152" />
      <circle cx="69" cy="64" r="1.6" fill="#384152" />
      <path d="M61 70C63 72 66 72 68 70" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 138C46 108 53 88 64 88C75 88 82 108 82 138" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M77 104L104 94" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="14" y="14" width="212" height="142" rx="18" fill="#EAF8F8" />
      <circle cx="194" cy="40" r="12" fill="#F0EEFF" />

      {/* Code board */}
      <rect x="86" y="34" width="114" height="86" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M102 56L95 62L102 68" stroke="#8B83F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M114 56L121 62L114 68" stroke="#8B83F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M132 62H184" stroke="#384152" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="98" y="80" width="88" height="22" rx="5" fill="#F0EEFF" stroke="#8B83F6" strokeWidth="1.4" />
      <path d="M108 91H168" stroke="#384152" strokeWidth="1.7" strokeLinecap="round" />

      {/* Character */}
      <circle cx="52" cy="70" r="14" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="48" cy="70" r="1.6" fill="#384152" />
      <circle cx="57" cy="70" r="1.6" fill="#384152" />
      <path d="M49 76C51 78 54 78 56 76" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M34 142C34 112 41 94 52 94C63 94 70 112 70 142" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M64 106L94 86" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="12" y="12" width="196" height="126" rx="16" fill="#DFF4E8" />
      <circle cx="176" cy="40" r="11" fill="#EAF8F8" />
      <circle cx="42" cy="44" r="9" fill="#F0EEFF" />

      <circle cx="96" cy="54" r="13.5" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="92" cy="53" r="1.6" fill="#384152" />
      <circle cx="101" cy="53" r="1.6" fill="#384152" />
      <path d="M92 60C94.5 62 98.5 62 101 60" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M78 124C78 96 85 78 96 78C107 78 114 96 114 124" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M79 88L60 68" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M113 88L134 68" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />

      {/* Verified badge */}
      <circle cx="152" cy="76" r="21" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M142 76L149 83L162 70" stroke="#1F5E3B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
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
      <rect x="12" y="12" width="216" height="136" rx="16" fill="#F0EEFF" />
      <rect x="114" y="34" width="90" height="62" rx="9" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <rect x="126" y="48" width="44" height="8" rx="3" fill="#EEF6FF" />
      <rect x="126" y="64" width="64" height="16" rx="4" fill="#8B83F6" />
      <circle cx="188" cy="116" r="11" fill="#EAF8F8" />

      {/* Guide character */}
      <circle cx="64" cy="58" r="14.5" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="60" cy="58" r="1.6" fill="#384152" />
      <circle cx="69" cy="58" r="1.6" fill="#384152" />
      <path d="M60 65C62.5 67 66.5 67 69 65" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 134C46 102 53 84 64 84C75 84 82 102 82 134" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M80 98L114 78" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="12" y="12" width="196" height="126" rx="16" fill="#FCE8E8" />
      <circle cx="44" cy="38" r="10" fill="#FFF3D9" />

      {/* Warning sign */}
      <path
        d="M150 40L184 98H116L150 40Z"
        fill="#FFFFFF"
        stroke="#384152"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M150 62V77" stroke="#8F2D2D" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="150" cy="86" r="2" fill="#8F2D2D" />

      {/* Character */}
      <circle cx="72" cy="58" r="13.5" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <circle cx="68" cy="58" r="1.6" fill="#384152" />
      <circle cx="77" cy="58" r="1.6" fill="#384152" />
      <path d="M68 65H76" stroke="#384152" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M54 126C54 96 61 80 72 80C83 80 90 96 90 126" fill="#FFFFFF" stroke="#384152" strokeWidth="1.9" />
      <path d="M86 96L122 86" stroke="#384152" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
