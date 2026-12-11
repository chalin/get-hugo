// Test support, not a test: loaded before `get.mjs` by Node's `--import`, it
// answers `fetch` in place of the network. Its release has an archive that its
// checksums file does not list.

globalThis.fetch = async () => new Response('a stand-in for the network\n');
