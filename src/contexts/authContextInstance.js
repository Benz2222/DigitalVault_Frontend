import { createContext } from 'react'

// Tách riêng để file Provider chỉ export component (yêu cầu của react-refresh).
export const AuthContext = createContext(null)
