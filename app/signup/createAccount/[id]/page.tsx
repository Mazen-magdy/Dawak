import CreateAccount from "./CreateAccount";

type CreateAccountPageProps = {
    params: Promise<{ id: string }>;
};

export const instant = false;

export default async function CreateAccountPage({ params }: CreateAccountPageProps) {
    const { id } = await params;

    return <CreateAccount id={id} />;
}