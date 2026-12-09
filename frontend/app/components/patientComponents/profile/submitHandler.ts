import { EditData } from "./EditProfile";

type position = {
    latitude : Number,
    longitude : Number
}

export default async function submitEdit(data :  EditData){
    let editdata : Partial<Omit<EditData, keyof position > & position> = {};
    editdata.name = data.name;
    editdata.phone = data.phone;
    editdata.address = data.address;
    if(data.latitude != "")
        editdata.latitude = Number(data.latitude);
    if(data.longitude != "")
        editdata.longitude = Number(data.longitude);
    const res = await fetch(`/api/patient/updateProfile`, {
        method : "POST",
        headers : {
            "Content-Type" : "application/json"
        },
        body : JSON.stringify(editdata)
    })
    const result = await res.json();
    return result;
}