import React from 'react';

// HOC to strip "x-line-number" and other debug props
export function sanitize(Component) {
  return React.forwardRef((props, ref) => {
    const safeProps = { ...props };
    delete safeProps['x-line-number'];
    delete safeProps['data-source']; 
    
    // If Component is a string (intrinsic), we just return it with safe props
    // If it's a function/class, we render it
    return <Component ref={ref} {...safeProps} />;
  });
}

// Helper to sanitize intrinsic elements
export const Safe = {
  group: sanitize('group'),
  mesh: sanitize('mesh'),
  primitive: sanitize('primitive'),
  ambientLight: sanitize('ambientLight'),
  spotLight: sanitize('spotLight'),
  pointLight: sanitize('pointLight'),
  directionalLight: sanitize('directionalLight'),
};
