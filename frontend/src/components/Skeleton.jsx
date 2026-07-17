export const Skeleton = ({ className, ...props }) => (
  <div 
    className={`bg-gray-800 animate-pulse rounded-md ${className}`} 
    {...props} 
  />
);
