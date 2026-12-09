'use client'

import { Dispatch, ReactNode, SetStateAction,createContext, useContext, useState } from "react"
import { ConnectionState as connectionType } from "../components/pharmacyComponents/LatestRequests"

type connectionStateType = {
    connectionState : connectionType
    setConnectionState : Dispatch<SetStateAction<connectionType>>
}

const ConnectionContext = createContext<connectionStateType | undefined>(undefined);

export function ConnectionContextProvider({children} :{children : ReactNode} ){
    const [connectionState, setConnectionState] = useState<connectionType>("connecting");
    return <ConnectionContext.Provider value={{connectionState, setConnectionState}}>
        {children}
    </ConnectionContext.Provider>
}

export function useConnectionContext(){
    const context = useContext(ConnectionContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}