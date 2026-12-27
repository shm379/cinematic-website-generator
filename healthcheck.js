'use strict';
// Keep health probes on loopback, even when the container has an HTTP proxy.
const http = require('node:http');
const req = http.get({
  host:'127.0.0.1', port:Number(process.env.PORT || 3000),
  path:'/healthz', timeout:2500, agent:false
}, res => {
  let body = '';
  res.setEncoding('utf8');
  res.on('data', part => {body += part;});
  res.on('end', () => {
    try {
      const status = JSON.parse(body);
      if (res.statusCode !== 200 || status.ok !== true || status.service !== 'cinemate') process.exitCode = 1;
    } catch { process.exitCode = 1; }
  });
  res.on('error', () => {process.exitCode = 1;});
});
req.on('timeout', () => req.destroy(new Error('Health probe timed out')));
req.on('error', err => {console.error(err.message); process.exitCode = 1;});
