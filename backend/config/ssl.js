import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import selfsigned from 'selfsigned';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const certDir = path.join(__dirname, '../certs');

export async function getOrCreateSSLCert() {
  if (!fs.existsSync(certDir)) {
    fs.mkdirSync(certDir, { recursive: true });
  }

  const keyPath = path.join(certDir, 'server.key');
  const certPath = path.join(certDir, 'server.cert');

  // Detect all active IPv4 addresses for SAN (Subject Alternative Names)
  const interfaces = os.networkInterfaces();
  const altNames = [
    { type: 2, value: 'localhost' },
    { type: 7, ip: '127.0.0.1' }
  ];

  let primaryIp = '127.0.0.1';

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        altNames.push({ type: 7, ip: iface.address });
        if (name.toLowerCase().includes('wi-fi') || name.toLowerCase().includes('wlan')) {
          primaryIp = iface.address;
        } else if (primaryIp === '127.0.0.1') {
          primaryIp = iface.address;
        }
      }
    }
  }

  // If cert and key already exist and are non-empty, reuse them
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    try {
      const key = fs.readFileSync(keyPath, 'utf8');
      const cert = fs.readFileSync(certPath, 'utf8');
      if (key.trim() && cert.trim()) {
        return { key, cert, primaryIp, altNames };
      }
    } catch (e) {
      console.warn('Re-generating SSL cert due to read error:', e.message);
    }
  }

  // Generate new institutional SSL certificate with SANs
  console.log(`[SSL] Generating institutional SSL Certificate for Wi-Fi IP: ${primaryIp}...`);
  const attrs = [
    { name: 'commonName', value: primaryIp },
    { name: 'countryName', value: 'IN' },
    { name: 'organizationName', value: 'Metropolitan Institute of Technology' },
    { shortName: 'OU', value: 'Identity & Access Verification Authority' }
  ];

  const pems = await selfsigned.generate(attrs, {
    days: 365,
    keySize: 2048,
    algorithm: 'sha256',
    extensions: [
      {
        name: 'basicConstraints',
        cA: true
      },
      {
        name: 'keyUsage',
        keyCertSign: true,
        digitalSignature: true,
        nonRepudiation: true,
        keyEncipherment: true,
        dataEncipherment: true
      },
      {
        name: 'subjectAltName',
        altNames
      }
    ]
  });

  fs.writeFileSync(keyPath, pems.private, 'utf8');
  fs.writeFileSync(certPath, pems.cert, 'utf8');

  console.log(`[SSL] Institutional SSL certificate generated successfully in: ${certDir}`);
  return { key: pems.private, cert: pems.cert, primaryIp, altNames };
}