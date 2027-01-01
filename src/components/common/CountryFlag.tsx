import React from 'react';
import { Globe } from 'lucide-react';

import gbFlag from 'flag-icons/flags/4x3/gb.svg';
import usFlag from 'flag-icons/flags/4x3/us.svg';
import caFlag from 'flag-icons/flags/4x3/ca.svg';
import auFlag from 'flag-icons/flags/4x3/au.svg';
import nzFlag from 'flag-icons/flags/4x3/nz.svg';
import deFlag from 'flag-icons/flags/4x3/de.svg';
import frFlag from 'flag-icons/flags/4x3/fr.svg';
import ieFlag from 'flag-icons/flags/4x3/ie.svg';
import nlFlag from 'flag-icons/flags/4x3/nl.svg';
import chFlag from 'flag-icons/flags/4x3/ch.svg';
import sgFlag from 'flag-icons/flags/4x3/sg.svg';
import aeFlag from 'flag-icons/flags/4x3/ae.svg';
import inFlag from 'flag-icons/flags/4x3/in.svg';
import lkFlag from 'flag-icons/flags/4x3/lk.svg';
import jpFlag from 'flag-icons/flags/4x3/jp.svg';
import krFlag from 'flag-icons/flags/4x3/kr.svg';
import seFlag from 'flag-icons/flags/4x3/se.svg';
import noFlag from 'flag-icons/flags/4x3/no.svg';
import dkFlag from 'flag-icons/flags/4x3/dk.svg';

interface CountryFlagProps {
  code: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps['size']>, string> = {
  xs: 'w-4 h-3',
  sm: 'w-5 h-3.5',
  md: 'w-6 h-4.5',
  lg: 'w-8 h-6',
  xl: 'w-10 h-7.5',
};

const FLAG_SRC_MAP: Record<string, string> = {
  uk: gbFlag,
  usa: usFlag,
  canada: caFlag,
  australia: auFlag,
  nz: nzFlag,
  de: deFlag,
  fr: frFlag,
  ie: ieFlag,
  nl: nlFlag,
  ch: chFlag,
  sg: sgFlag,
  ae: aeFlag,
  in: inFlag,
  lk: lkFlag,
  jp: jpFlag,
  kr: krFlag,
  se: seFlag,
  no: noFlag,
  dk: dkFlag,
};

export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  size = 'md',
  className = '',
}) => {
  const dim = SIZE_CLASSES[size];
  const src = FLAG_SRC_MAP[code.toLowerCase()];

  if (!src) {
    return (
      <span
        className={`${dim} rounded-[3px] shrink-0 bg-blue-50 border border-blue-200 inline-flex items-center justify-center text-[#2563EB] ${className}`}
        aria-hidden="true"
      >
        <Globe className="w-3/4 h-3/4" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={`${dim} object-cover rounded-[3px] shrink-0 shadow-[0_0_0_1px_rgba(15,23,42,0.12)] inline-block ${className}`}
    />
  );
};
