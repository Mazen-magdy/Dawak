
import Circle from "../components/SignupComponents/Circle"
import Header from "../components/SignupComponents/Header"
import Welcome from "../components/SignupComponents/Welcome"

export default function dashboard()
{
    return(
        <section className="flex flex-col items-center px-3 lg:!px-[30%]">
        <Circle />
        {/* <Header /> */}
        <Welcome />
        </section>
    )
}