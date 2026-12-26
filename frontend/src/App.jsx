import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import { ForgotPassword, ResetPassword } from './pages/Password'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import ImportUsers from './pages/ImportUsers'
import Stages from './pages/Stages'
import Assignments from './pages/Assignments'
import Messages from './pages/Messages'
import Documents from './pages/Documents'
import PfeProject from './pages/PfeProject'
import Profile from './pages/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/users" element={<Users />} />
              <Route path="/users/import" element={<ImportUsers />} />
              <Route path="/stages" element={<Stages />} />
              <Route path="/assignments" element={<Assignments />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/pfe" element={<PfeProject />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            
            <Route path="/" element={<Home />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
