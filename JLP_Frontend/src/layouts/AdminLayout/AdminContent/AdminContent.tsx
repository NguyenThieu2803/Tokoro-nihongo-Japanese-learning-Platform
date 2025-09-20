import { Outlet } from 'react-router-dom'
import { DashboardHeader } from '../AdminHeader/AdminHeader'
import { DashboardSidebar } from '../AdminSidebar/AdminSidebar'

function AdminContent() {
  return (
    <div className="flex min-h-screen w-full">
      <div className="fixed top-0 left-0 w-64 h-screen text-white z-20">
        <DashboardSidebar />
      </div>
      <div className="flex flex-col flex-1 ml-64">
        <div className="fixed top-0 left-64 right-0 h-16 bg-white shadow-md z-10">
          <DashboardHeader />
        </div>
        <main className="flex-1 pt-16 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminContent