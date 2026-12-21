
/**
 * Get start and end of today using Africa/Cairo timezone.
 * Handles timezone offset and daylight-saving changes.
 */
import getDistanceInKm from "../utils/getDistance.js"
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
 * Supports pagination, search by pharmacy name, and sorting by date or distance.
 */
export const getPharmacies = async (req, res) => {
    try {

        console.log("getPharmacies req query: ", req.query);
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const search = (req.query.search || "").trim();
        const sort = req.query.sort || "latest";
        const distanceSort = sort === "nearest" || sort === "farthest";

        if (!["nearest", "latest", "farthest", "oldest"].includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pharmacy sort option."
            });
        }

        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);
        if (
            distanceSort &&
            (
                req.query.latitude == null ||
                req.query.longitude == null ||
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                latitude < -90 ||
                latitude > 90 ||
                longitude < -180 ||
                longitude > 180
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid coordinates are required to sort by distance."
            });
        }

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        const selectPharmacies = (withCount = true) => {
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
            `, withCount ? { count: "exact" } : {});

            if (search) {
                query = query.ilike("name", `%${search}%`);
            }

            return query;
        };

        let pharmacies;
        let total;

        if (distanceSort) {
            const batchSize = 500;
            const allPharmacies = [];
            let exactTotal = null;

            // Distance sorting must happen before slicing the requested page.
            for (let offset = 0; ; offset += batchSize) {
                const {
                    data,
                    error,
                    count
                } = await selectPharmacies(offset === 0)
                    .order("created_at", { ascending: false })
                    .order("id", { ascending: true })
                    .range(offset, offset + batchSize - 1);

                if (error) {
                    throw error;
                }

                if (offset === 0) {
                    exactTotal = count;
                }
                const batch = data || [];
                allPharmacies.push(...batch);

                if (
                    batch.length < batchSize ||
                    (exactTotal !== null && allPharmacies.length >= exactTotal)
                ) {
                    break;
                }
            }
            total = exactTotal ?? allPharmacies.length;



            pharmacies = allPharmacies
                .map((pharmacy) => ({
                    pharmacy,
                    distance: getDistanceInKm(pharmacy, { latitude, longitude })
                }))
                .sort((left, right) => {
                    if (left.distance == null && right.distance != null) return 1;
                    if (right.distance == null && left.distance != null) return -1;

                    if (left.distance != null && right.distance != null) {
                        const distanceDifference = sort === "nearest"
                            ? left.distance - right.distance
                            : right.distance - left.distance;
                        if (distanceDifference !== 0) return distanceDifference;
                    }

                    const latestFirst = right.pharmacy.created_at.localeCompare(
                        left.pharmacy.created_at
                    );
                    return latestFirst || left.pharmacy.id.localeCompare(right.pharmacy.id);
                })
                .slice(from, to + 1)
                .map(({ pharmacy }) => pharmacy);
        } else {
            const {
                data,
                error,
                count
            } = await selectPharmacies()
                .order("created_at", { ascending: sort === "oldest" })
                .order("id", { ascending: true })
                .range(from, to);

            if (error) {
                throw error;
            }

            pharmacies = data || [];
            total = count ?? 0;
        }

        return res.status(200).json({
            success: true,
            message: "Pharmacies retrieved successfully.",
            pharmacies,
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
 * Get paginated pending requests with this pharmacy's response state.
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
        const todayOnly = req.query.today === "true";
        const sort = req.query.sort || "latest";
        const responseStatus = req.query.responseStatus || "all";

        if (!["latest", "oldest"].includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request sort option."
            });
        }

        if (!["all", "responded", "notresponded"].includes(responseStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid response status filter."
            });
        }

        // Get all request IDs this pharmacy has responded to.
        const { data: pharmacyResponses, error: responsesError } =
            await req.supabase
                .from("response")
                .select("request_id, status")
                .eq("pharmacy_id", pharmacyId);

        if (responsesError) throw responsesError;

        const respondedRequestIds = new Set(
            (pharmacyResponses || []).map(response =>
                String(response.request_id)
            )
        );
        const unavailableRequestIds = new Set(
            (pharmacyResponses || [])
                .filter(response => response.status === false)
                .map(response => String(response.request_id))
        );

        // Insights: today's pending requests only.
        const { data: todayRequests, error: todayError } =
            await req.supabase
                .from("request")
                .select("id")
                // .eq("status", "pending")
                .contains("visited_pharmacies", [pharmacyId])
                .gte("created_at", start)
                .lt("created_at", end);

        if (todayError) throw todayError;

        const total = todayRequests?.length ?? 0;

        const responded = (todayRequests || []).filter(request =>
            respondedRequestIds.has(String(request.id))
        ).length;

        const waitingForReply = total - responded;

        // Requests list: apply response and date filters before sorting and pagination.
        const noRespondedRequests =
            responseStatus === "responded" && respondedRequestIds.size === 0;
        let requests = [];
        let requestCount = 0;

        if (!noRespondedRequests) {
            let requestsQuery = req.supabase
                .from("request")
                .select(
                    "id, created_at, name, image, status",
                    { count: "exact" }
                )
                // .eq("status", "pending")
                .contains("visited_pharmacies", [pharmacyId]);

            if (todayOnly) {
                requestsQuery = requestsQuery
                    .gte("created_at", start)
                    .lt("created_at", end);
            }

            if (responseStatus === "responded") {
                requestsQuery = requestsQuery.in("id", [...respondedRequestIds]);
            } else if (
                (responseStatus === "notresponded" || todayOnly) &&
                respondedRequestIds.size > 0
            ) {
                requestsQuery = requestsQuery.not(
                    "id",
                    "in",
                    `(${[...respondedRequestIds].join(",")})`
                );
            }

            const { data, error: requestsError, count } = await requestsQuery
                .order("created_at", { ascending: sort === "oldest" })
                .range(from, to);

            if (requestsError) throw requestsError;
            requests = data || [];
            requestCount = count ?? 0;
        }

        const requestsWithResponseStatus = (requests || []).map(request => ({
            ...request,
            has_responded: respondedRequestIds.has(String(request.id)),
            unavailable: unavailableRequestIds.has(String(request.id))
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
                total: requestCount,
                totalPages: Math.ceil(requestCount / limit),
                hasNextPage: to + 1 < requestCount,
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
// export const getRequestById = async (req, res) =>{
//     const {id : request_id} = req.params;
//     console.log(request_id)
//     if(!request_id){
//         return res.status(400).json({status : false,
//             message:"invalid request_id"});
//     }
//     const {data, error} = await req.supabase.from("request")
//                         .select()
//                         .eq("id", request_id)
//     if(error){
//         return res.status(500).json({status : false, message: error})
//     }
//     const { data: visitedPharmacies, error: visitErr } = await req.supabase
//     .from("pharmacy")
//     .select("*")
//     .in("id", data[0].visited_pharmacies);
//     if(visitErr){
//         console.log("visit err",visitErr);
//     }
//     console.log(visitedPharmacies);
//     data[0].visited_pharmacies = visitedPharmacies;
//     console.log(data[0]);
//     const {data: responses, error: resError} = await req.supabase.from("response")
//     .select()
//     .eq("request_id", data[0].id);
//     if(resError){
//         return res.status(500).json({status : false, message: resError})
//     }
//     console.log("responses\n", responses);

//     responses.forEach(async element => {
//         const {data : pharmacy, error : pharmError} = await req.supabase.from("pharmacy")
//         .select()
//         .eq("id", element.pharmacy_id);

//         if(pharmError){
//             return res.status(500).json({status : false, message: pharmError})
//         }
//         element.pharmacy = pharmacy[0];
//         console.log(element);
//         delete element.pharmacy_id;
//     });
//     console.log("responoses after filter",responses);
//     let request_data = {...data[0],
//         responses
//     }
//     return res.status(200).json({"message": true, data : request_data});
// }




export const getRequestById = async (req, res) => {
    try {
        const { id: request_id } = req.params;

        // Validate request ID
        if (!request_id) {
            return res.status(400).json({
                status: false,
                message: "Invalid request_id"
            });
        }

        // Get request details
        const { data: request, error: requestError } = await req.supabase
            .from("request")
            .select("*")
            .eq("id", request_id)
            .single();

        if (requestError) {
            return res.status(500).json({
                status: false,
                message: requestError.message
            });
        }

        // Get visited pharmacies
        let visitedPharmacies = [];

        if (request.visited_pharmacies?.length > 0) {
            const { data, error } = await req.supabase
                .from("pharmacy")
                .select("*")
                .in("id", request.visited_pharmacies);

            if (error) {
                return res.status(500).json({
                    status: false,
                    message: error.message
                });
            }

            visitedPharmacies = data;
        }

        // Get responses with related pharmacy details
        const { data: responses, error: responsesError } =
            await req.supabase
                .from("response")
                .select(`
                    *,
                    pharmacy (
                        *
                    )
                `)
                .eq("request_id", request_id);

        if (responsesError) {
            return res.status(500).json({
                status: false,
                message: responsesError.message
            });
        }

        // Build final response
        const request_data = {
            ...request,
            visited_pharmacies: visitedPharmacies,
            responses: responses ?? []
        };

        return res.status(200).json({
            status: true,
            data: request_data
        });

    } catch (error) {
        console.error("getRequestById error:", error);

        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
};


