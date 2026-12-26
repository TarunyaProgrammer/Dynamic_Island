import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

if (process.platform !== 'darwin') process.exit(0);
const root = process.cwd();
const helperBundle = path.join(root, 'build', 'BeaconEventKitHelper.app');
const contentsDir = path.join(helperBundle, 'Contents');
const executableDir = path.join(contentsDir, 'MacOS');
const output = path.join(executableDir, 'BeaconEventKitHelper');
const infoPlist = path.join(root, 'apps', 'main', 'integrations', 'apple', 'BeaconEventKitHelper-Info.plist');
fs.rmSync(helperBundle, { recursive: true, force: true });
fs.mkdirSync(executableDir, { recursive: true });
fs.copyFileSync(infoPlist, path.join(contentsDir, 'Info.plist'));
const developerDirectory = execFileSync('xcode-select', ['-p'], { encoding: 'utf8' }).trim();
if (!/\/Xcode[^/]*\.app\/Contents\/Developer$/.test(developerDirectory)) {
  throw new Error('Beacon EventKit packaging requires full Xcode. Install a matching Xcode release, then run: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer');
}
const moduleCache = path.join(root, 'build', '.swift-module-cache');
fs.mkdirSync(moduleCache, { recursive: true });
// Build for Apple Silicon and Intel, then merge into one universal binary so
// both packaged architectures ship a helper that runs.
const slices = ['arm64', 'x86_64'].map((arch) => {
  const slice = path.join(root, 'build', `BeaconEventKitHelper-${arch}`);
  execFileSync('xcrun', [
    'swiftc', '-O', '-suppress-warnings',
    // Keep the helper compatible with Beacon's pre-macOS-14 installs while
    // selecting the modern EventKit permission APIs at runtime on newer macOS.
    '-target', `${arch}-apple-macos13.0`,
    path.join(root, 'apps/main/integrations/apple/BeaconEventKitHelper.swift'), '-o', slice,
  ], {
    stdio: 'inherit',
    env: {
      ...process.env,
      CLANG_MODULE_CACHE_PATH: moduleCache,
      SWIFT_MODULE_CACHE_PATH: moduleCache,
    },
  });
  return slice;
});
execFileSync('xcrun', ['lipo', '-create', ...slices, '-output', output], { stdio: 'inherit' });
for (const slice of slices) fs.rmSync(slice);
// Ad-hoc signature; a real Developer ID signature replaces it when configured.
execFileSync('codesign', ['--force', '--sign', '-', helperBundle], { stdio: 'inherit' });
