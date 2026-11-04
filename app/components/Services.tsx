import Image from "next/image"
import dummyimg from "../Icons/dummyimg.svg"
export default function Services()
{

    return(
        <section className="px-8 py-16">
            <h1 className="text-center my-2 text-primary">
                خدمتنا
            </h1>

            <div className="flex flex-col justify-center items-center lg:grid lg:grid-cols-3 lg:gap-8">
                <Image src={dummyimg} alt="dummy" className="col-start-1 col-span-1 lg:w-fit" />
                <p className="text-right col-start-2 col-span-2 flex justify-end items-center leading-8">
                    دواك منصة عربية تجمع بين الصيدليات والمرضى لتسهيل عملية البحث عن الأدوية في محيط سكنك أو في مدينتك.
                    اكتب اسم الدواء الذي تبحث عنه، وتعرّف على الصيدليات القريبة التي يتوفر لديها، ثم تواصل معها بسهولة
                    واحصل على الرد المناسب في الوقت المناسب.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-right *:hover:scale-105 *:transition-all">
                <article className="rounded-2xl bg-white/60 p-6">
                    <h2 className="text-primary mb-3">ابحث بسهولة</h2>
                    <p className="leading-8">
                        اكتب اسم الدواء أو المادة الفعالة، وسنساعدك في الوصول إلى الخيارات المتاحة بالقرب منك.
                    </p>
                </article>
                <article className="rounded-2xl bg-white/60 p-6">
                    <h2 className="text-primary mb-3">تواصل مع الصيدليات</h2>
                    <p className="leading-8">
                        أرسل طلبك إلى الصيدليات المسجّلة وتابع ردودها من مكان واحد دون الحاجة إلى البحث الطويل.
                    </p>
                </article>
                <article className="rounded-2xl bg-white/60 p-6">
                    <h2 className="text-primary mb-3">وفّر وقتك</h2>
                    <p className="leading-8">
                        اعرف أين تجد دواءك قبل الخروج من المنزل، واتخذ قرارك بثقة واطمئنان.
                    </p>
                </article>
            </div>
        </section>
    )
}