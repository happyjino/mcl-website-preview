window.mclDemoPath = function () {
  var loc = location.pathname;
  var i = loc.indexOf('/mcl/');
  var path = i >= 0 ? loc.slice(i) : loc;
  if (path.length > 1 && path.charAt(path.length - 1) === '/') path = path.slice(0, -1);
  return path;
};
window.mclDemo = function (path) {
  if (typeof path !== 'string' || path.charAt(0) !== '/') return path;
  path = path.replace(/\.do(?=(#|\?|$))/, '.html');
  var loc = location.pathname;
  var i = loc.indexOf('/mcl/');
  var prefix = i >= 0 ? loc.slice(0, i) : '';
  return prefix + path;
};
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('form.bn-search01 form, .bn-search01 form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
    });
  });
  document.querySelectorAll('a.file-down-btn, a[href="#mcl-demo-unsupported"], a[href*="streamdocsViewer"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
    });
    link.setAttribute('aria-disabled', 'true');
    link.setAttribute('title', 'Attachment preview is not available on this design preview');
  });
});
