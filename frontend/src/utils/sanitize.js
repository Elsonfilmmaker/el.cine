import React from 'react';

// HOC to strip "x-line-number" and other debug props
// We use React.createElement to bypass JSX-based source map injection
export function sanitize(Component) {
  return React.forwardRef((props, ref) => {
    const safeProps = { ...props };
    delete safeProps['x-line-number'];
    delete safeProps['data-source']; 
    
    if (ref) safeProps.ref = ref;

    return React.createElement(Component, safeProps);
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
