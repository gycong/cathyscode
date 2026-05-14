import { createContext, useState } from 'react'

export const GlobalVar = createContext({})

export const GlobalVarProvider = props => {
  const [requestCount, setRequestCount] = useState(0)

  return (
    <GlobalVar.Provider
      value={{
        requestCount,
        setRequestCount,
      }}
    >
      {props.children}
    </GlobalVar.Provider>
  )
}
