import AdminRequestDetails from "../../../components/adminComponents/AdminRequestDetails";

export default async function AdminRequestPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    return <AdminRequestDetails id={id} />;
}
