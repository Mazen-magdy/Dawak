import CreateAccount from "./CreateAccount";
import CreateAccountPharmacy from "./CreateAccountPharmacy"
type CreateAccountPageProps = {
    params: Promise<{ id: string }>;
};

export const instant = false;

export default async function CreateAccountPage({ params }: CreateAccountPageProps) {
    const { id } = await params;
    console.log(id);
    return <>
        { (id == "patient")? <CreateAccount /> : <CreateAccountPharmacy /> };
    </>
}