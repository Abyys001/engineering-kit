// Kit SVG rules: keep viewBox, strip metadata/editor cruft, single-colour fills → currentColor.
export default {
  multipass: true,
  plugins: [
    { name: 'preset-default', params: { overrides: { removeViewBox: false } } },
    'removeDimensions',
    { name: 'removeAttrs', params: { attrs: ['data-name', 'class'] } },
  ],
};
