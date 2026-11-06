import Link from "next/link"
import Card from "../SignupComponents/Card"
import user from "../../Icons/signupIcons/User.svg"
import pharmacy from "../../Icons/signupIcons/Pharmacy.svg"
export default function Welcome()
{
    return(
        <section className="flex flex-col w-full h-fit  items-center gap-4 text-center mt-40 text-primary">
            <div className="flex flex-col gap-4">
                <h1 className="!text-5xl">أهلا بك في دواك!</h1>
                <p className="text-grey">اختر نوع حسابك لتبدأ</p>
            </div>
            <Card id={"patient"} icon={user} header={"مريض"} description={"دور على دوائك واعرف الصيدليات اللي ممكن تلاقيه فيها."} />
            <Card id={"pharmacy"} icon={pharmacy} header={"صيدلية"} description={"استقبل طلبات الأدوية ورد على استفسارات المرضى."} />
            <div>
                <p className="font-thin"> لديك حساب بالفعل ؟ <Link href={"../login"} className="font-bold">تسجيل الدخول</Link> </p>
            </div>
        </section>
    )
}