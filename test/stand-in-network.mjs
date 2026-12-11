// Test support, not a test: loaded before `get.mjs` by Node's `--import`, it
// answers `fetch` in place of the network, and ends every wait at once. Each
// request gets the next outcome listed in `STAND_IN_OUTCOMES`: a status, or
// `no response`. Once the list is used up, its release has an archive that its
// checksums file does not list.

const outcomes = JSON.parse(process.env.STAND_IN_OUTCOMES ?? '[]');

globalThis.fetch = async () => {
  const outcome = outcomes.shift();
  if (outcome === 'no response') throw new TypeError('no response');
  return new Response('a stand-in for the network\n', { status: outcome });
};

const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (callback) => realSetTimeout(callback);
