import { z } from "zod";

const profileSchema = z.object({
    name: z.string().trim().min(2).optional(),
    phone: z.string().regex(/^01[0125][0-9]{8}$/).optional(),
    img: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional()
}).strict();

const emailSchema = z.string().email();
const passwordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8)
}).strict();
const pharmacyStatusSchema = z.object({
    status: z.enum(["active", "inactive"])
}).strict();

const getPagination = (query) => {
    const pageValue = Number(query.page ?? 1);
    const limitValue = Number(query.limit ?? 20);
    const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
    const limit = Number.isSafeInteger(limitValue)
        ? Math.min(50, Math.max(1, limitValue))
        : 20;

    return {
        page,
        limit,
        from: (page - 1) * limit,
        to: page * limit - 1
    };
};

const sendError = (res, error, message) => {
    console.error(message, error);
    return res.status(500).json({
        success: false,
        message
    });
};

export const getAdminProfile = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("admin")
            .select("id, name, email, phone, img, address, latitude, longitude, last_modified")
            .eq("id", req.user.id)
            .maybeSingle();

        if (error) return sendError(res, error, "Failed to retrieve admin profile.");
        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found."
            });
        }

        return res.status(200).json({ success: true, data });
    } catch (error) {
        return sendError(res, error, "Failed to retrieve admin profile.");
    }
};

export const updateAdminProfile = async (req, res) => {
    try {
        const parsed = profileSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data.",
                errors: parsed.error.issues
            });
        }
        if (Object.keys(parsed.data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No profile fields were provided."
            });
        }

        const { data, error } = await req.supabase
            .from("admin")
            .update({
                ...parsed.data,
                last_modified: new Date().toISOString()
            })
            .eq("id", req.user.id)
            .select("id, name, email, phone, img, address, latitude, longitude, last_modified")
            .maybeSingle();

        if (error) return sendError(res, error, "Failed to update admin profile.");
        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found."
            });
        }

        return res.status(200).json({ success: true, data });
    } catch (error) {
        return sendError(res, error, "Failed to update admin profile.");
    }
};

export const updateAdminEmail = async (req, res) => {
    try {
        const parsed = emailSchema.safeParse(req.body?.email);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        const { data: profile, error: profileError } = await req.supabase
            .from("admin")
            .update({
                email: parsed.data,
                last_modified: new Date().toISOString()
            })
            .eq("id", req.user.id)
            .select("id, name, email, phone, img, address, latitude, longitude, last_modified")
            .maybeSingle();
        if (profileError) {
            return res.status(400).json({
                success: false,
                message: profileError.message
            });
        }
        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found."
            });
        }

        const { data: authData, error: authError } =
            await req.supabase.auth.admin.updateUserById(req.user.id, {
                email: parsed.data,
                email_confirm: true
            });
        if (authError) {
            const { error: rollbackError } = await req.supabase
                .from("admin")
                .update({ email: req.user.email })
                .eq("id", req.user.id);
            if (rollbackError) {
                console.error("Admin email rollback failed:", rollbackError);
            }
            return res.status(400).json({
                success: false,
                message: rollbackError
                    ? "Could not update auth email or restore the profile email."
                    : authError.message
            });
        }

        return res.status(200).json({
            success: true,
            data: profile,
            authEmail: authData.user.email
        });
    } catch (error) {
        return sendError(res, error, "Failed to update admin email.");
    }
};

export const updateAdminPassword = async (req, res) => {
    try {
        const parsed = passwordSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: "Current password and a new password of at least 8 characters are required."
            });
        }
        if (parsed.data.currentPassword === parsed.data.newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from the current password."
            });
        }

        const { data: signedIn, error: signInError } =
            await req.supabase.auth.signInWithPassword({
                email: req.user.email,
                password: parsed.data.currentPassword
            });
        if (signInError || signedIn.user?.id !== req.user.id) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const { error } = await req.supabase.auth.admin.updateUserById(
            req.user.id,
            { password: parsed.data.newPassword }
        );
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({ success: true });
    } catch (error) {
        return sendError(res, error, "Failed to update admin password.");
    }
};

export const getAdminRequests = async (req, res) => {
    try {
        const { page, limit, from, to } = getPagination(req.query);
        const { data: requests, error, count } = await req.supabase
            .from("request")
            .select("id, created_at, name, image, status, patient_id, visited_pharmacies", {
                count: "exact"
            })
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) return sendError(res, error, "Failed to retrieve requests.");

        return res.status(200).json({
            success: true,
            requests: requests || [],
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
        return sendError(res, error, "Failed to retrieve requests.");
    }
};

export const getAdminRequestById = async (req, res) => {
    const id = parseRecordId(req.params.id);
    if (id === null) {
        return res.status(400).json({ success: false, message: "Invalid request ID." });
    }

    try {
        const { data: request, error: requestError } = await req.supabase
            .from("request")
            .select("id, created_at, name, image, status, patient_id, visited_pharmacies")
            .eq("id", id)
            .maybeSingle();
        if (requestError) {
            return sendError(res, requestError, "Failed to retrieve request.");
        }
        if (!request) {
            return res.status(404).json({ success: false, message: "Request not found." });
        }

        const { data: responses, error: responsesError } = await req.supabase
            .from("response")
            .select("id, created_at, status, price, amount, notes, request_id, pharmacy_id")
            .eq("request_id", id)
            .order("created_at", { ascending: false });
        if (responsesError) {
            return sendError(res, responsesError, "Failed to retrieve request responses.");
        }

        const pharmacyIds = [...new Set((responses || []).map((response) => response.pharmacy_id))];
        let pharmaciesById = new Map();
        if (pharmacyIds.length > 0) {
            const { data: pharmacies, error: pharmaciesError } = await req.supabase
                .from("pharmacy")
                .select("id, name, image, phone, address, latitude, longitude")
                .in("id", pharmacyIds);
            if (pharmaciesError) {
                return sendError(res, pharmaciesError, "Failed to retrieve response pharmacies.");
            }
            pharmaciesById = new Map((pharmacies || []).map((pharmacy) => [pharmacy.id, pharmacy]));
        }

        return res.status(200).json({
            success: true,
            request: {
                ...request,
                responses: (responses || []).map((response) => ({
                    ...response,
                    pharmacy: pharmaciesById.get(response.pharmacy_id) || null
                }))
            }
        });
    } catch (error) {
        return sendError(res, error, "Failed to retrieve request.");
    }
};

export const getAdminResponses = async (req, res) => {
    try {
        const { page, limit, from, to } = getPagination(req.query);
        const { data, error, count } = await req.supabase
            .from("response")
            .select("id, created_at, status, price, amount, notes, request_id, pharmacy_id", {
                count: "exact"
            })
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) return sendError(res, error, "Failed to retrieve responses.");
        const responseRows = data || [];
        const requestIds = [...new Set(responseRows.map((response) => response.request_id))];
        const pharmacyIds = [...new Set(responseRows.map((response) => response.pharmacy_id))];
        const [requestResult, pharmacyResult] = await Promise.all([
            requestIds.length > 0
                ? req.supabase.from("request").select("id, name").in("id", requestIds)
                : Promise.resolve({ data: [], error: null }),
            pharmacyIds.length > 0
                ? req.supabase.from("pharmacy").select("id, name").in("id", pharmacyIds)
                : Promise.resolve({ data: [], error: null })
        ]);
        if (requestResult.error) {
            return sendError(res, requestResult.error, "Failed to retrieve response requests.");
        }
        if (pharmacyResult.error) {
            return sendError(res, pharmacyResult.error, "Failed to retrieve response pharmacies.");
        }
        const requestsById = new Map((requestResult.data || []).map((request) => [request.id, request]));
        const pharmaciesById = new Map((pharmacyResult.data || []).map((pharmacy) => [pharmacy.id, pharmacy]));

        return res.status(200).json({
            success: true,
            responses: responseRows.map((response) => ({
                ...response,
                request: requestsById.get(response.request_id) || null,
                pharmacy: pharmaciesById.get(response.pharmacy_id) || null
            })),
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
        return sendError(res, error, "Failed to retrieve responses.");
    }
};

export const getAdminPharmacies = async (req, res) => {
    try {
        const { page, limit, from, to } = getPagination(req.query);
        const { data, error, count } = await req.supabase
            .from("pharmacy")
            .select("id, name, email, description, image, phone, address, latitude, longitude, status, admin_disabled, links, legal_docs, created_at, last_modified", {
                count: "exact"
            })
            .order("created_at", { ascending: false })
            .range(from, to);

        if (error) return sendError(res, error, "Failed to retrieve pharmacies.");
        return res.status(200).json({
            success: true,
            pharmacies: data || [],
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
        return sendError(res, error, "Failed to retrieve pharmacies.");
    }
};

const parseRecordId = (value) => {
    if (!/^[1-9]\d*$/.test(value || "")) return null;
    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
};

export const deleteAdminRequest = async (req, res) => {
    const id = parseRecordId(req.params.id);
    if (id === null) {
        return res.status(400).json({ success: false, message: "Invalid request ID." });
    }

    try {
        const { data, error } = await req.supabase.rpc(
            "admin_delete_request",
            { p_request_id: id }
        );
        if (error) {
            return sendError(res, error, "Failed to delete request.");
        }
        if (!data) return res.status(404).json({ success: false, message: "Request not found." });
        return res.status(200).json({ success: true });
    } catch (error) {
        return sendError(res, error, "Failed to delete request.");
    }
};

export const deleteAdminResponse = async (req, res) => {
    const id = parseRecordId(req.params.id);
    if (id === null) {
        return res.status(400).json({ success: false, message: "Invalid response ID." });
    }

    try {
        const { data, error } = await req.supabase
            .from("response")
            .delete()
            .eq("id", id)
            .select("id")
            .maybeSingle();
        if (error) return sendError(res, error, "Failed to delete response.");
        if (!data) return res.status(404).json({ success: false, message: "Response not found." });
        return res.status(200).json({ success: true });
    } catch (error) {
        return sendError(res, error, "Failed to delete response.");
    }
};

export const updateAdminPharmacyStatus = async (req, res) => {
    const idSchema = z.string().uuid();
    const id = idSchema.safeParse(req.params.id);
    const parsed = pharmacyStatusSchema.safeParse(req.body);
    if (!id.success || !parsed.success) {
        return res.status(400).json({
            success: false,
            message: "A valid pharmacy ID and status are required."
        });
    }

    try {
        const { data: current, error: currentError } = await req.supabase
            .from("pharmacy")
            .select("admin_disabled, last_modified")
            .eq("id", id.data)
            .maybeSingle();
        if (currentError) {
            return sendError(res, currentError, "Failed to verify pharmacy account.");
        }
        if (!current) {
            return res.status(404).json({ success: false, message: "Pharmacy not found." });
        }

        const { data, error } = await req.supabase
            .from("pharmacy")
            .update({
                admin_disabled: parsed.data.status === "inactive",
                last_modified: new Date().toISOString()
            })
            .eq("id", id.data)
            .select("id, name, status, admin_disabled")
            .maybeSingle();
        if (error) return sendError(res, error, "Failed to update pharmacy status.");
        if (!data) return res.status(404).json({ success: false, message: "Pharmacy not found." });

        const { error: authError } = await req.supabase.auth.admin.updateUserById(
            id.data,
            {
                ban_duration: parsed.data.status === "inactive" ? "876000h" : "none"
            }
        );
        if (authError) {
            const { error: rollbackError } = await req.supabase
                .from("pharmacy")
                .update({
                    admin_disabled: current.admin_disabled,
                    last_modified: current.last_modified
                })
                .eq("id", id.data);
            if (rollbackError) {
                console.error("Pharmacy status rollback failed:", rollbackError);
            }
            return res.status(500).json({
                success: false,
                message: rollbackError
                    ? "Could not update pharmacy status or restore its previous status."
                    : "Could not update pharmacy authentication status."
            });
        }

        if (data.admin_disabled) {
            req.io.in(`pharmacy_${id.data}`).disconnectSockets(true);
        }

        return res.status(200).json({ success: true, pharmacy: data });
    } catch (error) {
        return sendError(res, error, "Failed to update pharmacy status.");
    }
};

export const deleteAdminPharmacy = async (req, res) => {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) {
        return res.status(400).json({ success: false, message: "Invalid pharmacy ID." });
    }

    try {
        const { data: pharmacy, error: pharmacyError } = await req.supabase
            .from("pharmacy")
            .select("id")
            .eq("id", id.data)
            .maybeSingle();
        if (pharmacyError) {
            return sendError(res, pharmacyError, "Failed to verify pharmacy account.");
        }
        if (!pharmacy) {
            return res.status(404).json({ success: false, message: "Pharmacy not found." });
        }

        const { data: deleted, error: deleteError } = await req.supabase.rpc(
            "admin_delete_pharmacy",
            { p_pharmacy_id: id.data }
        );
        if (deleteError) {
            return sendError(res, deleteError, "Failed to delete pharmacy and its responses.");
        }
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Pharmacy not found." });
        }

        req.io.in(`pharmacy_${id.data}`).disconnectSockets(true);

        const { error: authError } = await req.supabase.auth.admin.deleteUser(id.data);
        if (authError) {
            console.error("Pharmacy Auth account deletion failed:", authError);
            return res.status(500).json({
                success: false,
                message: "Pharmacy data and responses were removed, but Auth account cleanup failed."
            });
        }
        return res.status(200).json({ success: true });
    } catch (error) {
        return sendError(res, error, "Failed to delete pharmacy account.");
    }
};
