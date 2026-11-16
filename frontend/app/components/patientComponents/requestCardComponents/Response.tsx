type ResponseProps = {
    type: string
}

export default function Response({ type }: ResponseProps){
    return<div className="px-8 p-2 rounded-2xl text-center border-2 border-primary">
        {type}
    </div>
}