import { createServer } from "node:http";

const pages = new Map([
  ["/control", {
    title: "SecureView control",
    markup: `<p>Everything on this page can appear in a Windows capture.</p>
      <nav aria-label="Test fixtures">
        <a href="/protected">Test whole-window protection</a>
        <a href="/redact">Test placeholder replacement</a>
      </nav>`,
  }],
  ["/protected", {
    title: "SecureView whole-window fixture",
    markup: `<p>Fictional payroll value:
      <secureview>SV-DEMO-6417</secureview>
      </p><p><a href="/control">Return to the control</a></p>`,
  }],
  ["/redact", {
    title: "SecureView placeholder fixture",
    markup: `<p>Payroll review for Demo Employee</p>
      <dl>
        <div><dt>Department</dt><dd>Operations</dd></div>
        <div><dt>Monthly pay</dt><dd><secureview>Amount withheld<template data-original>$6,420.00</template></secureview></dd></div>
        <div><dt>Bank account</dt><dd><secureview>Account withheld<template data-original>SV-DEMO-6417</template></secureview></dd></div>
      </dl>
      <p><a href="/control">Return to the control</a></p>`,
  }],
]);

const port = Number(process.env.SECUREVIEW_PORT ?? 8091);

createServer((request, response) => {
  const page = pages.get(request.url);
  if (!page || request.method !== "GET") {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
  }).end(`<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title}</title>
  <style>
    :root { color-scheme: light; font: 17px/1.5 system-ui, sans-serif; }
    body { max-width: 46rem; margin: 3rem auto; padding: 0 1rem; color: #1a312b; }
    nav { display: grid; gap: .6rem; }
    dl div { display: grid; grid-template-columns: 9rem 1fr; align-items: center; margin-block: .55rem; }
    dd { margin: 0; }
    secureview { display: inline-flex; align-items: center; box-sizing: border-box; min-width: 12rem; min-height: 2rem; padding-inline: .35rem; background: white; font-weight: 600; }
    a { color: #145241; }
  </style>
  <main>
    <h1>${page.title}</h1>
    ${page.markup}
  </main>
</html>`);
}).listen(port, "127.0.0.1", () => {
  console.log("SecureView fixtures at http://127.0.0.1:" + port + "/control");
});
