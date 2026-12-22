import assert from "node:assert/strict";
import { createServer } from "node:net";
import test from "node:test";
import { bosPort } from "./lab-cdp.mjs";

test("başka bir oturumun bağlantı noktası kullanılmaz", async () => {
	const server = createServer();
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	try {
		const { port } = server.address();
		await assert.rejects(bosPort(port), { code: "EADDRINUSE" });
		assert.notEqual(await bosPort(), port);
	} finally {
		server.close();
	}
});
