import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { runTests } from '@vscode/test-electron';

async function main(): Promise<void> {
  const profile = await mkdtemp(path.join(tmpdir(), 'hexpad-test-'));
  const executable = process.env.VSCODE_EXECUTABLE_PATH;
  const userData = path.join(profile, 'user');
  const workspace = path.join(profile, 'workspace');
  try {
    await mkdir(path.join(userData, 'User'), { recursive: true });
    await mkdir(workspace);
    await writeFile(path.join(userData, 'User', 'settings.json'), JSON.stringify({
      'chat.disableAIFeatures': true,
      'files.simpleDialog.enable': true
    }));
    await runTests({
      ...(executable ? { vscodeExecutablePath: executable } : { version: '1.90.2' }),
      extensionDevelopmentPath: process.env.HEXPAD_EXTENSION_PATH ?? path.resolve(__dirname, '../..'),
      extensionTestsPath: path.join(__dirname, 'integration', 'index.js'),
      launchArgs: [
        workspace,
        '--disable-extensions',
        '--disable-workspace-trust',
        '--skip-welcome',
        '--skip-release-notes',
        '--user-data-dir', userData,
        '--extensions-dir', path.join(profile, 'extensions')
      ]
    });
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
