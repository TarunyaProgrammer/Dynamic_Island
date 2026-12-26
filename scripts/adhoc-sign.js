// SPDX-License-Identifier: MIT

import { execFileSync } from 'node:child_process';
import path from 'node:path';

/**
 * electron-builder afterPack hook. Without an Apple Developer certificate
 * electron-builder leaves the bundle unsigned, and macOS reports a downloaded
 * copy as "damaged". An ad-hoc signature avoids that; users still get the
 * unidentified-developer warning. If a certificate is configured,
 * electron-builder re-signs afterwards and replaces this signature.
 */
export default async function adhocSign(context) {
  if (context.electronPlatformName !== 'darwin') return;
  const appPath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], { stdio: 'inherit' });
}
