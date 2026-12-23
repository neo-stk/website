// Copies the OpenAPI description of NeoDesk's HTTP API from a server checkout into
// content/openapi.json, the file the build makes the API reference from (src/openapi.ts).
//
//   node openapi-sync.ts <server-checkout>
//
// The server keeps the description by hand in neodesk-server/openapi/openapi.json, and its
// tests hold it to the routes. Run this after the file changed there, build, and commit the
// copy with what the build changed. The file is copied byte for byte; the script only
// checks that it is an OpenAPI 3.1 document first.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const server = process.argv[2];
if (!server) {
	console.error('Usage: node openapi-sync.ts <server-checkout>');
	process.exit(2);
}
const from = path.join(server, 'neodesk-server', 'openapi', 'openapi.json');
if (!fs.existsSync(from)) {
	console.error(`${from} does not exist: give the folder of a checkout of neo-stk/neodesk`);
	process.exit(2);
}
const data = fs.readFileSync(from);
let spec: { openapi?: string; paths?: Record<string, unknown> };
try {
	spec = JSON.parse(data.toString('utf8'));
} catch (e) {
	console.error(`${from}: not JSON: ${(e as Error).message}`);
	process.exit(1);
}
if (!spec.openapi?.startsWith('3.1') || !spec.paths) {
	console.error(`${from}: not an OpenAPI 3.1 description`);
	process.exit(1);
}
const to = path.join(root, 'content', 'openapi.json');
const before = fs.existsSync(to) ? fs.readFileSync(to) : undefined;
fs.writeFileSync(to, data);
console.log(before?.equals(data) ? 'content/openapi.json is the same as before' : `Copied ${Object.keys(spec.paths).length} paths to content/openapi.json`);
