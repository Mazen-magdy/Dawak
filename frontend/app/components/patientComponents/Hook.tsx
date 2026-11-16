type userData = {
    name : string,
    id : number
}

export default function Actions()
{
    const userData = {
        id : 1,
        name: "mazen",
    }
    return<div className="">
    <h1 className="text-right" lang="ar">{userData.name} أهلاً</h1>
    <div className="!w-full gap-3 card  *:text-background *:text-right flex flex-col items-end bg-primary rounded-2xl p-3">
        <h1 className="p-0">بتدور على دواء؟</h1>
        <p>اطلب أدويتك من أقرب الصيدليات
            المعتمدة بسهولة وبأسرع وقت</p>
        <button className="bg-decoration text-white px-6 py-2 !text-center rounded-lg">اطلب الآن</button>
    </div>
    </div>
}