import { planDigest } from './campaign-plan.ts'
import type { CommunityBrowserEngine } from './community-browser.ts'
import type { PreparedCommunity } from './community-types.ts'

/** Identity of verified shipped bytes and the public invocation. Independent
 * preparation snapshots reuse the same frozen installed closure for A/A. */
export function davebenchArtifactIdentities(peers: readonly (PreparedCommunity & { browser?: CommunityBrowserEngine })[]) {
  return peers.filter(peer => peer.artifact).map(peer => {
    const artifact = peer.artifact!, browser = peer.browser
    const bytes = { version: artifact.version, kind: artifact.kind, module: artifact.sha256, closure: artifact.installedClosureSha256, integrity: artifact.integrity,
      companions: artifact.adapterCompanions?.map(value => ({ name: value.name, version: value.version, integrity: value.integrity, closure: value.closureSha256 })),
      browser: browser ? { kind: browser.kind, entry: browser.artifactSha256, files: browser.files?.map(value => value.sha256).sort(), addon: browser.zenuml ? { entry: browser.zenuml.entry, version: browser.zenuml.version } : undefined } : undefined }
    return { project: peer.node.id, version: artifact.version, bytes, invocation: peer.node.benchmark, identity: planDigest({ bytes, invocation: peer.node.benchmark }) }
  })
}
