export const hotEventsPath = '/__eightshift/hot-events';

export function startHotEvents(port) {
	const clients = new Set();
	const server = Bun.serve({
		hostname: '127.0.0.1',
		port,
		fetch(request, server) {
			if (request.method !== 'GET' || new URL(request.url).pathname !== hotEventsPath) {
				return new Response(null, { status: 404 });
			}

			server.timeout(request, 0);
			let client;

			return new Response(
				new ReadableStream(
					{
						start(controller) {
							client = controller;
							clients.add(client);
							client.enqueue(': connected\n\n');
						},
						cancel() {
							clients.delete(client);
						},
					},
					{ highWaterMark: 8 },
				),
				{ headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' } },
			);
		},
	});
	const send = (message) => {
		for (const client of clients) {
			if (client.desiredSize > 0) {
				client.enqueue(message);
			} else {
				client.close();
				clients.delete(client);
			}
		}
	};

	const heartbeat = setInterval(() => send(': keepalive\n\n'), 15000);

	return {
		publish: () => send('data: update\n\n'),
		stop: async () => {
			clearInterval(heartbeat);

			for (const client of clients) {
				client.close();
			}

			clients.clear();
			await server.stop(true);
		},
	};
}
