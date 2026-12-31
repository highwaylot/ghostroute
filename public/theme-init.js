// Sets the theme before the first paint. Mirrors ThemeContext.loadTheme: dark
// unless light was chosen.
try {
  document.documentElement.setAttribute('data-theme', localStorage.getItem('tagsmiths-theme-choice') === 'light' ? 'light' : 'dark');
} catch (e) {}
