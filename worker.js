// Static site on Cloudflare, behaving like GitHub Pages did: the bare domain redirects to www
// (the canonical address), and a page answers at both /support and /support.html.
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
      return env.ASSETS.fetch(new Request(url, request));
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && !last.includes('.')) {
      url.pathname += '.html';
      return env.ASSETS.fetch(new Request(url, request));
    }
    return res;
  },
};
