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
    return<>
    <h1 className="text-right" lang="ar">{userData.name} أهلاً</h1>
    <div className="card *:text-background *:text-right flex flex-col items-end bg-primary rounded-2xl p-3">
        <h1 className="p-0">بتدور على دواء؟</h1>
        <p>اطلب أدويتك من أقرب الصيدليات
            المعتمدة بسهولة وبأسرع وقت</p>
        <button className="bg-decoration rounded-2xl">اطلب الآن</button>
    </div>
    </>
}