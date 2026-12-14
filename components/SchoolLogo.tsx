'use client';
import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface SchoolLogoProps {
  logoUrl?: string;
  schoolName?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Replaceable School Logo component.
 * Renders a custom uploaded/configured logo URL when provided,
 * and falls back cleanly to a replaceable emblem placeholder.
 */
export default function SchoolLogo({
  logoUrl,
  schoolName = 'School Management System',
  size = 'lg',
}: SchoolLogoProps) {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === 'sm'
      ? 'w-6 h-6'
      : size === 'md'
      ? 'w-12 h-12'
      : 'w-16 h-16';

  if (logoUrl && !imgError) {
    return (
      <div className={`${dimensions} flex items-center justify-center shrink-0`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${schoolName} Logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <div className="w-6 h-6 rounded-full bg-[#0284c7] flex items-center justify-center text-white shadow-xs shrink-0">
        <GraduationCap className="w-3.5 h-3.5" />
      </div>
    );
  }

  if (size === 'md') {
    return (
      <div className="w-10 h-10 rounded-xl bg-white text-[#0284c7] flex items-center justify-center shadow shrink-0">
        <GraduationCap className="w-6 h-6" />
      </div>
    );
  }

  // Compact replaceable placeholder crest matching system blue palette
  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div className="w-14 h-14 rounded-2xl bg-[#0284c7] p-1 shadow-md flex items-center justify-center">
        <div className="w-full h-full rounded-xl bg-white flex items-center justify-center text-[#0284c7]">
          <GraduationCap className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}
