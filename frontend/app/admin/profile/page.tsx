import AdminProfileForm from "../../components/adminComponents/AdminProfileForm";
import { getAdminProfile } from "../getAdminProfile";

export default async function AdminProfilePage() {
    const profile = await getAdminProfile();
    return <AdminProfileForm profile={profile} />;
}
