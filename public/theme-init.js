// Sets the theme before the first paint. Mirrors ThemeContext.loadTheme: dark
// unless light was chosen.
try {
  document.documentElement.setAttribute('data-theme', localStorage.getItem('tagsmiths-theme-choice') === 'light' ? 'light' : 'dark');
} catch (e) {}

// The course pages are prebuilt in the classic layout at step 1. For someone
// with the focus layout or saved progress, that would show for a moment and
// then be replaced. This marks the page so index.css keeps the lesson area
// blank until Workspace.tsx has drawn the right one.
try {
  var track = /^\/(html\/website|html\/email|css\/website|security\/web)\/?$/.exec(location.pathname);
  if (track) {
    var name = { 'html/website': '', 'html/email': 'email-', 'css/website': 'css-', 'security/web': 'security-' }[track[1]];
    if (
      localStorage.getItem('tagsmiths-layout') === 'focus' ||
      Number(localStorage.getItem(name ? 'tagsmiths-' + name + 'step' : 'tagsmiths-step-v3')) > 0 ||
      localStorage.getItem('tagsmiths-' + name + 'code')
    )
      document.documentElement.setAttribute('data-restoring', '');
  }
} catch (e) {}
