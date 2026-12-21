import React from 'react';
import { EXERCISE_POSES } from '../lib/constants';
import type { PoseKey } from '../types';

interface ExercisePoseProps {
  pose: string;
  className?: string;
}

export const ExercisePose: React.FC<ExercisePoseProps> = ({ pose, className = 'w-14 h-14' }) => {
  const key: PoseKey = pose in EXERCISE_POSES ? (pose as PoseKey) : 'squat';
  const def = EXERCISE_POSES[key];

  return (
    <div
      className={`shrink-0 flex items-center justify-center rounded-xl bg-[#13201b] border border-[#3a3320]/70 ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label={`${key} exercise pose`}
        className="w-11 h-11 stroke-[#d9ad4e] stroke-[3.8] fill-none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={def.path} />
        <circle cx={def.head[0]} cy={def.head[1]} r="5" />
      </svg>
    </div>
  );
};
