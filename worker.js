// Static site on Cloudflare, behaving like GitHub Pages did. Real files (pages ending .html, styles, scripts, images) are
// served straight from the uploaded assets without running this code, so they don't count against the Workers request limit.
// This code only runs for what isn't a file: "/" (the home page) and extensionless page names like /support. The bare domain
// is sent to www by a Cloudflare Redirect Rule (and here as a backstop).
const through = (res) => {
  const r = new Response(res.body, res);
  r.headers.set('x-sl-worker', '1'); // marks the few responses that did pass through this code
  return r;
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'sportslink.in') {
      url.hostname = 'www.sportslink.in';
      return Response.redirect(url.toString(), 301);
    }
    const last = url.pathname.split('/').pop() ?? '';
    if (last === '') {
      url.pathname += 'index.html';
      return through(await env.ASSETS.fetch(new Request(url, request)));
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && !last.includes('.')) {
      url.pathname += '.html';
      return through(await env.ASSETS.fetch(new Request(url, request)));
    }
    return through(res);
  },
};
