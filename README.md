# Deelum 6GL website

The official site for the Deelum programming language. Static HTML, CSS and JavaScript with locally hosted fonts and icons. No build or package install is required.

## Publish

1. Put these files at the root of the main branch in [deelum-lang/deelum-lang.github.io](https://github.com/deelum-lang/deelum-lang.github.io). The root must contain index.html.
2. In Settings → Pages, select Deploy from a branch, then main and / (root). Save.
3. Open https://deelum-lang.github.io/ after the Pages deployment succeeds. Test /downloads/ and a missing path to check the custom 404.

For local development, serve this directory at the root of any static HTTP server. For example, run `python3 -m http.server 8000` and visit http://localhost:8000/.

## Sixth-generation programming

The /6gl/ page defines the project’s use of 6GL. Its interactive example models the club scoring rule locally. Keep its translation in sync with the bundled club example.

## Releases

The downloads page and assets/release.js include the v1.0.0 asset URLs, sizes and SHA-256 digests. The site checks GitHub’s public API for newer releases, caching responses in the tab for five minutes. If GitHub is rate limited or unavailable, the embedded version remains usable. Actual downloads require access to GitHub.

When changing package naming, update the file patterns in assets/site.js. Refresh the fallback data in assets/release.js and downloads/index.html after a release, plus the version on the homepage and changelog. Keep sitemap.xml in sync when adding pages.

The homepage interpreter is an intentionally limited browser demo. It never executes arbitrary JavaScript or sends the editor contents to a server. The full compiler is distributed separately.

## Credits

Deelum logo from the compiler repository. Space Grotesk, Inter, IBM Plex Mono, Lucide and Simple Icons license files are included in assets/.
