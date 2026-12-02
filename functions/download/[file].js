// Cloudflare Pages Function: serves the Wortschatz APKs from this site's own address.
// A github.com link gets grabbed by the GitHub app on phones that have it, and its
// in-app browser stalls APK downloads at 100%, so the file is streamed through here.
const REPO = 'Ankush610/Wortschatz-releases'; // keep in sync with releaseRepo in data.json

export async function onRequestGet({ params }) {
  const file = params.file;
  if (!/^[\w.-]+\.apk$/.test(file)) return new Response('Not found', { status: 404 });

  const gh = await fetch(`https://github.com/${REPO}/releases/latest/download/${file}`);
  if (!gh.ok) return new Response('Not found', { status: 404 });

  const headers = new Headers({
    'Content-Type': 'application/vnd.android.package-archive',
    'Content-Disposition': `attachment; filename="${file}"`,
    'Cache-Control': 'public, max-age=300',
  });
  const size = gh.headers.get('Content-Length');
  if (size) headers.set('Content-Length', size);
  return new Response(gh.body, { headers });
}
