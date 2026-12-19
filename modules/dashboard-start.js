document.addEventListener('DOMContentLoaded', () => {
  pk17Install();
  pk17dInstall();
  document.querySelectorAll('#pk17Shell .pk17-top, #pk17Shell .pk17-approvedHero').forEach(node => node.remove());
}, { once: true });
