import { describe, it, expect } from 'vitest';
import { wormPaths } from './worm-paths.js';

describe('wormPaths', () => {
  it('builds manifest path', () => {
    expect(wormPaths.deployManifest('u1', 'my-app', 'd1')).toBe(
      'users/u1/projects/my-app/deployments/d1/manifest.json',
    );
  });

  it('builds artifact path', () => {
    expect(wormPaths.artifact('u1', 'my-app', 'd1', 'index.html')).toContain('artifacts/index.html');
  });
});
