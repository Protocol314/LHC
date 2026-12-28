// Classic script: reports start-up problems even when the modules cannot load
window.bootFail = message => {
  const el = document.getElementById('loadmsg');
  if (el) el.textContent = message ?? (location.protocol === 'file:'
    ? 'Browsers block JavaScript modules in pages opened directly from disk. Start a local web server as described in README.md.'
    : 'The scripts could not be loaded. Check your internet connection and reload the page.');
};
