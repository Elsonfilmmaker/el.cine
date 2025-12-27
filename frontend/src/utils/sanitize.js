import React from 'react';

// HOC to strip "x-line-number", "x-component" and other debug props
// We use React.createElement to bypass JSX-based source map injection
export function sanitize(Component) {
  return React.forwardRef((props, ref) => {
    const safeProps = {};
    
    // Aggressive filtering
    for (const key in props) {
        if (Object.prototype.hasOwnProperty.call(props, key)) {
            // Filter out known debug prefixes and specific props
            if (
                !key.startsWith('x-') && 
                key !== 'data-source' && 
                key !== '__source' && 
                key !== '__self'
            ) {
                safeProps[key] = props[key];
            }
        }
    }
    
    if (ref) safeProps.ref = ref;

    return React.createElement(Component, safeProps);
  });
}

// Proxy to automatically sanitize any intrinsic element (mesh, group, material, geometry, etc.)
export const Safe = new Proxy({}, {
  get: (target, prop) => {
    return sanitize(prop);
  }
});
