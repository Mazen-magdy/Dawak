export  function  Connected(){
    return <div className="rounded-xl min-h-fit h-6 bg-accent-2 text-white w-fit px-4 flex flex-row items-center justify-between gap-4">
        متصل للاستقبال
        <span className="block w-3 h-3 rounded-full bg-accent"></span>
    </div>
}
export  function  Disconnected(){
    return <div className="rounded-xl bg-stroke text-white w-fit px-4 flex flex-row items-center justify-between gap-4">
        غير متصل
    </div>
}