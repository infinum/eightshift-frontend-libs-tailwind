import { expect, test } from 'bun:test';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { editorWorkerPlugin } from '../bun/media.mjs';

test.each(['legacy', 'minified', 'manifest', 'invalid manifest'])('Smart Image worker: %s', async (mode) => {
	const root = await mkdtemp(join(tmpdir(), 'es-worker-'));
	try {
		const dist = join(root, '@eightshift/ui-components/dist');
		const dir = join(dist, 'components/smart-image');
		await mkdir(dir, { recursive: true });
		const factory = mode.includes('manifest');
		const path = join(dir, factory ? 'create-image-analysis-worker.js' : 'smart-image.js');
		const asset = 'image-analysis-worker-test.js';
		const quote = mode === 'legacy' ? '"' : '`';
		await writeFile(path, factory ? '' : `new Worker(new URL(new URL(${quote}../../assets/${asset}${quote}, import.meta.url).href, ${quote}${quote} + import.meta.url));`);
		if (factory) {
			await writeFile(join(dist, 'smart-image-worker-manifest.json'), JSON.stringify({ version: 1, worker: mode === 'manifest' ? `./assets/${asset}` : `../${asset}` }));
		}
		let load;
		let worker;
		editorWorkerPlugin({ getEditorWorker: () => worker, setEditorWorker: (value) => { worker = value; } }).setup({ onLoad: (_, callback) => { load = callback; } });
		if (mode === 'invalid manifest') {
			await expect(load({ path })).rejects.toThrow('Invalid smart-image worker manifest');
			return;
		}
		const result = await load({ path });
		expect(worker).toBe(join(dist, 'assets', asset));
		expect(result.contents).toContain(`new URL("editor-assets/${asset}", __eightshiftEditorScriptUrl)`);
		if (factory) expect(result.contents).toContain('export const createImageAnalysisWorker');
	} finally {
		await rm(root, { recursive: true });
	}
});
