# 9lives website — GitHub Pages package

Upload the contents of this ZIP at the root of your existing GitHub Pages repository. Keep repository-only files (especially CNAME and workflows) intact. The existing config.js uses the earlier site's public Supabase configuration; verify it against your currently deployed config before replacing it. No database migrations or DNS changes are included.

Homepage: original 9lives preview markup, CSS and mascot with real navigation, and releases read from label_stats. Preview-only demo, login, report and workspace scripts are removed. Login: original A&R artwork alongside the existing production auth form. Other routes: retained production demo, artist, A&R, admin, stats and promotions functionality with a light visual skin, not an exact replica of every preview dashboard. Promotions depend on existing backend tables/functions.

No full live authentication, submissions, email or campaign writes were verified. See PROMOTIONS-README.md for the original promotion configuration.
