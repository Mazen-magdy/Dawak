type RequestWithResponses = {
	id: number
	responses: unknown[]
}

type RequestListPayload = {
	requests?: RequestWithResponses[]
	pagination?: {
		hasNextPage?: boolean
	}
}

export async function POST(
	req: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params;
	const authorization = req.headers.get("authorization");
	const token = authorization?.replace(/^Bearer\s+/i, "");
	const apiUrl = process.env.NEXT_PUBLIC_API_URL;

	if (!apiUrl) {
		return Response.json(
			{ success: false, message: "API URL is not configured." },
			{ status: 500 },
		);
	}

	for (let page = 1; ; page += 1) {
		const response = await fetch(
			`${apiUrl}/data-lists/requests?page=${page}&limit=50`,
			{
				headers: token ? { Authorization: `Bearer ${token}` } : {},
				cache: "no-store",
			},
		);
		const payload: unknown = await response.json();

		if (!response.ok) {
			return Response.json(payload, { status: response.status });
		}

		if (
			typeof payload !== "object" ||
			payload === null ||
			!("requests" in payload) ||
			!Array.isArray(payload.requests)
		) {
			return Response.json(
				{ success: false, message: "Invalid requests response from API." },
				{ status: 502 },
			);
		}

		const result = payload as RequestListPayload;
		if (!Array.isArray(result.requests)) {
			return Response.json(
				{ success: false, message: "Invalid requests response from API." },
				{ status: 502 },
			);
		}

		const request = result.requests.find(
			(item) => String(item.id) === id,
		);

		if (request) {
			return Response.json(
				{ success: true, data: request },
				{ status: 200 },
			);
		}

		if (!result.pagination?.hasNextPage) {
			return Response.json(
				{ success: false, message: "Request not found." },
				{ status: 404 },
			);
		}
	}
}