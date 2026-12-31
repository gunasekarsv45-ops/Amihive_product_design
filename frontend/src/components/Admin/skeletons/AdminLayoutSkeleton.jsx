import React from 'react';

export const AdminSkeletonShimmer = ({ className = '', rounded = 'rounded-md' }) => (
  <div className={`skeleton-shimmer ${rounded} ${className}`} />
);

export const AdminSidebarSkeleton = () => null;

export const AdminTopbarSkeleton = () => null;
