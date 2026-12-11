
/**
 * Get start and end of today using Africa/Cairo timezone.
 * Handles timezone offset and daylight-saving changes.
 */
const getCairoDayRange = () => {
    const timeZone = "Africa/Cairo";

    const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    });

    const getZonedMidnightUTC = (year, month, day) => {
        const target = Date.UTC(year, month - 1, day);

        let candidate = target;

        for (let i = 0; i < 3; i++) {
            const parts = Object.fromEntries(
                formatter.formatToParts(new Date(candidate))
                    .filter(part => part.type !== "literal")
                    .map(part => [part.type, Number(part.value)])
            );

            const localAsUTC = Date.UTC(
                parts.year,
                parts.month - 1,
                parts.day,
                parts.hour,
                parts.minute,
                parts.second
            );

            candidate = target - (localAsUTC - candidate);
        }

        return new Date(candidate).toISOString();
    };

    const now = new Date();

    const date = Object.fromEntries(
        formatter.formatToParts(now)
            .filter(part =>
                ["year", "month", "day"].includes(part.type)
            )
            .map(part => [part.type, Number(part.value)])
    );

    const tomorrow = new Date(Date.UTC(
        date.year,
        date.month - 1,
        date.day + 1
    ));

    return {
        start: getZonedMidnightUTC(
            date.year,
            date.month,
            date.day
        ),
        end: getZonedMidnightUTC(
            tomorrow.getUTCFullYear(),
            tomorrow.getUTCMonth() + 1,
            tomorrow.getUTCDate()
        )
    };
};


/**
 * Get pharmacies list
 * Supports pagination and search by pharmacy name.
 */
export const getPharmacies = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const search = (req.query.search || "").trim();

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = req.supabase
            .from("pharmacy")
            .select(`
                id,
                name,
                description,
                image,
                phone,
                address,
                latitude,
                longitude,
                status,
                links,
                created_at,
                last_modified
            `, { count: "exact" })
            .order("created_at", { ascending: false })
            .range(from, to);

        // Search pharmacies by name
        if (search) {
            query = query.ilike("name", `%${search}%`);
        }

        const { data, error, count } = await query;

        if (error) {
            throw error;
        }

        const total = count ?? 0;

        return res.status(200).json({
            success: true,
            message: "Pharmacies retrieved successfully.",
            pharmacies: data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: to + 1 < total,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        console.error("Get pharmacies error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve pharmacies.",
            error: error.message
        });
    }
};


/**
 * Get patient's requests with their responses
 * and the pharmacy details for each response.
 *
 * Supports:
 * - Pagination
 * - Today's requests filter (Africa/Cairo timezone)
 */
export const getPatientRequests = async (req, res) => {
    try {
        const patientId = req.user.id;

        // Pagination
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        // Today filter
        const todayOnly = req.query.today === "true";

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        // 1. Get patient's requests
        let requestsQuery = req.supabase
            .from("request")
            .select(`
                id,
                created_at,
                name,
                image,
                status,
                patient_id,
                visited_pharmacies
            `, { count: "exact" })
            .eq("patient_id", patientId);

        // Filter today's requests using Cairo timezone
        if (todayOnly) {
            const { start, end } = getCairoDayRange();

            requestsQuery = requestsQuery
                .gte("created_at", start)
                .lt("created_at", end);
        }

        // Apply sorting and pagination
        requestsQuery = requestsQuery
            .order("created_at", { ascending: false })
            .range(from, to);

        const {
            data: requests,
            error: requestsError,
            count
        } = await requestsQuery;

        if (requestsError) {
            throw requestsError;
        }

        // 2. No requests found
        if (!requests || requests.length === 0) {
            const total = count ?? 0;

            return res.status(200).json({
                success: true,
                message: "Requests retrieved successfully.",
                requests: [],
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                    hasNextPage: false,
                    hasPreviousPage: page > 1
                }
            });
        }

        // 3. Get request IDs
        const requestIds = requests.map(request => request.id);

        // 4. Get all responses belonging to these requests
        const {
            data: responses,
            error: responsesError
        } = await req.supabase
            .from("response")
            .select(`
                id,
                created_at,
                status,
                price,
                amount,
                notes,
                request_id,
                pharmacy_id
            `)
            .in("request_id", requestIds)
            .order("created_at", { ascending: false });

        if (responsesError) {
            throw responsesError;
        }

        // 5. Get unique pharmacy IDs from responses
        const pharmacyIds = [
            ...new Set(
                (responses || []).map(response => response.pharmacy_id)
            )
        ];

        let pharmacies = [];

        // 6. Get pharmacy details
        if (pharmacyIds.length > 0) {
            const {
                data,
                error: pharmaciesError
            } = await req.supabase
                .from("pharmacy")
                .select(`
                    id,
                    name,
                    description,
                    image,
                    phone,
                    address,
                    latitude,
                    longitude,
                    status,
                    links
                `)
                .in("id", pharmacyIds);

            if (pharmaciesError) {
                throw pharmaciesError;
            }

            pharmacies = data || [];
        }

        // 7. Map pharmacies by ID
        const pharmaciesMap = new Map(
            pharmacies.map(pharmacy => [
                pharmacy.id,
                pharmacy
            ])
        );

        // 8. Group responses by request ID
        const responsesMap = new Map();

        for (const response of responses || []) {
            const requestId = String(response.request_id);

            if (!responsesMap.has(requestId)) {
                responsesMap.set(requestId, []);
            }

            responsesMap.get(requestId).push({
                id: response.id,
                created_at: response.created_at,
                status: response.status,
                price: response.price,
                amount: response.amount,
                notes: response.notes,
                pharmacy_id: response.pharmacy_id,

                pharmacy:
                    pharmaciesMap.get(response.pharmacy_id) || null
            });
        }

        // 9. Attach responses to each request
        const result = requests.map(request => ({
            ...request,
            responses: responsesMap.get(String(request.id)) || []
        }));

        const total = count ?? 0;

        // 10. Return response
        return res.status(200).json({
            success: true,
            message: "Requests retrieved successfully.",
            requests: result,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: to + 1 < total,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        console.error("Get patient requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve patient requests.",
            error: error.message
        });
    }
};

/**
 * Get pending requests that have not already received a response from this pharmacy.
 */


export const getPharmacyRequests = async (req, res) => {
    try {
        const pharmacyId = req.user.id;

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        const { start, end } = getCairoDayRange();

        // Get all request IDs this pharmacy has responded to.
        const { data: pharmacyResponses, error: responsesError } =
            await req.supabase
                .from("response")
                .select("request_id")
                .eq("pharmacy_id", pharmacyId);

        if (responsesError) throw responsesError;

        const respondedRequestIds = new Set(
            (pharmacyResponses || []).map(response =>
                String(response.request_id)
            )
        );

        // Insights: today's pending requests only.
        const { data: todayRequests, error: todayError } =
            await req.supabase
                .from("request")
                .select("id")
                .eq("status", "pending")
                .gte("created_at", start)
                .lt("created_at", end);

        if (todayError) throw todayError;

        const total = todayRequests?.length ?? 0;

        const responded = (todayRequests || []).filter(request =>
            respondedRequestIds.has(String(request.id))
        ).length;

        const waitingForReply = total - responded;

        // Requests list: ALL pending requests, without a date filter.
        const { data: requests, error: requestsError, count } =
            await req.supabase
                .from("request")
                .select(
                    "id, created_at, name, image, status",
                    { count: "exact" }
                )
                .eq("status", "pending")
                .order("created_at", { ascending: false })
                .range(from, to);

        if (requestsError) throw requestsError;

        const requestsWithResponseStatus = (requests || []).map(request => ({
            ...request,
            has_responded: respondedRequestIds.has(String(request.id))
        }));

        return res.status(200).json({
            success: true,
            message: "Pharmacy requests retrieved successfully.",
            insights: {
                total,
                responded,
                waiting_for_reply: waitingForReply
            },
            requests: requestsWithResponseStatus,
            pagination: {
                page,
                limit,
                total: count ?? 0,
                totalPages: Math.ceil((count ?? 0) / limit),
                hasNextPage: to + 1 < (count ?? 0),
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        console.error("Get pharmacy requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve pharmacy requests.",
            error: error.message
        });
    }
};


/**
 * Get the patient's requests without response or pharmacy details.
 */
export const allrequests = async (req, res) => {
    try {
        const patientId = req.user.id;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );
        const todayOnly = req.query.today === "true";
        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let requestsQuery = req.supabase
            .from("request")
            .select(`
                id,
                created_at,
                name,
                image,
                status,
                patient_id,
                visited_pharmacies
            `, { count: "exact" })
            .eq("patient_id", patientId);

        if (todayOnly) {
            const { start, end } = getCairoDayRange();
            requestsQuery = requestsQuery
                .gte("created_at", start)
                .lt("created_at", end);
        }

        const {
            data: requests,
            error,
            count
        } = await requestsQuery
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) {
            throw error;
        }

        const total = count ?? 0;

        return res.status(200).json({
            success: true,
            message: "Requests retrieved successfully.",
            requests: requests || [],
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: to + 1 < total,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        console.error("Get patient requests without response details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve patient requests.",
            error: error.message
        });
    }
};
/**
 *  Get request details
 */
export const getRequestById = async (req, res) =>{
    const {id : request_id} = req.params;
    console.log(request_id)
    if(!request_id){
        return res.status(400).json({status : false,
            message:"invalid request_id"});
    }
    const {data, error} = await req.supabase.from("request")
                        .select()
                        .eq("id", request_id)
    if(error){
        return res.status(500).json({status : false, message: error})
    }
    const {data: responses, error: resError} = await req.supabase.from("response")
    .select()
    .eq("request_id", data[0].id);
    if(resError){
        return res.status(500).json({status : false, message: resError})
    }
    responses.forEach(async element => {
        const {data : pharmacy, error : pharmError} = await req.supabase.from("pharmacy")
        .select()
        .eq("id", element.pharmacy_id);

        if(pharmError){
            return res.status(500).json({status : false, message: pharmError})
        }
        element.pharmacy = pharmacy[0];
        console.log(element);
        delete element.pharmacy_id;
    });
    console.log("responoses after filter",responses);
    let request_data = {...data[0],
        responses : data,
    }
    return res.status(200).json({"message": true, data : request_data});
}
