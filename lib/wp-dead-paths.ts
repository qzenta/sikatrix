export const WP_DEAD_PREFIXES = [
  "/wp-admin",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
];

export const WP_DEAD_EXACT = [
  "/wp-login.php",
  "/wp-register.php",
  "/xmlrpc.php",
  "/wp-cron.php",
  "/wp-config.php",
  "/wp-settings.php",
  "/wp-load.php",
  "/wp-signup.php",
  "/wp-activate.php",
  "/wp-comments-post.php",
  "/wp-trackback.php",
  "/readme.html",
  "/license.txt",
];

export function isDeadWordPressPath(pathname: string): boolean {
  const isDeadPrefix = WP_DEAD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
  return isDeadPrefix || WP_DEAD_EXACT.includes(pathname);
}
