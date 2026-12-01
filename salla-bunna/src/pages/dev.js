/* Dev-only gallery of shared components (body class "bn-dev" never occurs on Salla). */
(function () {
  BN.page('bn-dev', function () {
    var root = BN.takeOver('dev');
    var grid = BN.h('div', { class: 'bn-grid bn-container', style: { paddingTop: '24px' } });
    root.appendChild(grid);
    BN.products({ limit: 4 }).then(function (ps) { ps.forEach(function (p) { grid.appendChild(BN.productCard(p)); }); });
  });
})();
