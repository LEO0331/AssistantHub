module.exports = {
  forbidden: [
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    { name: 'frontend-not-api', severity: 'error', from: { path: '^src/' }, to: { path: '^api/' } },
    { name: 'api-not-frontend', severity: 'error', from: { path: '^api/' }, to: { path: '^src/' } },
    { name: 'shared-independent', severity: 'error', from: { path: '^shared/' }, to: { path: '^(src|api)/' } },
    { name: 'services-not-routes', severity: 'error', from: { path: '^api/src/services/' }, to: { path: '^api/src/routes/' } }
  ],
  options: { doNotFollow: { path: 'node_modules' }, exclude: { path: '\\.test\\.' } }
};
