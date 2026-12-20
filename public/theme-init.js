// Sets the saved (or system) theme before the first paint. Mirrors
// ThemeContext.loadTheme: a saved choice wins, otherwise the system setting.
try {
  var t = localStorage.getItem('tagsmiths-theme');
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
} catch (e) {}
