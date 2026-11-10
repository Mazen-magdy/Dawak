type ResponseProps = {
    type: string
}

export default function Response({ type }: ResponseProps){
    return<>
        {type}
    </>
}