import React from 'react';

// HOC to strip "x-line-number", "x-component" and other debug props
// We use React.createElement to bypass JSX-based source map injection
export function sanitize(Component) {
  return React.forwardRef((props, ref) => {
    const safeProps = {};
    
    // Whitelist approach might be too strict, so blacklist pattern matching
    Object.keys(props).forEach(key => {
        // Filter out known debug prefixes and specific props
        if (!key.startsWith('x-') && key !== 'data-source' && key !== '__source' && key !== '__self') {
            safeProps[key] = props[key];
        }
    });
    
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
