import React from 'react';
import MasterSkeletonLoader from './MasterSkeletonLoader';

/**
 * MasterLoader for Admin
 * Replaced text/spinner loader with dedicated Admin MasterSkeletonLoader.
 */
export const MasterLoader = ({
  template = 'default',
  loading = true,
  duration = 750,
  className = '',
  children,
  ...rest
}) => {
  return (
    <MasterSkeletonLoader
      template={template}
      loading={loading}
      duration={duration}
      className={className}
      {...rest}
    >
      {children}
    </MasterSkeletonLoader>
  );
};

export const Loader = MasterLoader;
export default MasterLoader;
