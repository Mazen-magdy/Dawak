export default function PatientLayout({children} : LayoutProps<"/patient">)
{
    return(

        <section className="bg-background">
            {children}
        </section>
    )
}