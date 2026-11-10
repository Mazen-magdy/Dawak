 
export default function Wave()
{
    return(
        <div>
            <div className="absolute left-0 w-full h-2 bg-primary z-10">
                <svg viewBox="0 0 45000 100" preserveAspectRatio="none">
                    <path
                        d="M0 0H400V75C300 100 100 50 0 75Z"
                        fill="currentColor"
                    />
                </svg>
            </div>
        </div>
    )
}

export  function Divider()
{
    return(
        <div className="h-1 border-b-2 opacity-30 border-grey w-5/6 m-auto"></div>
    )
}
