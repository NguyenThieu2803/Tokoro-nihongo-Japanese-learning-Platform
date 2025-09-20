import MainHeader from '../MainHeader/MainHeader'
import MainFooter from '../MainFooter/MainFooter'
import { Outlet } from 'react-router-dom'
function MainContent() {
  return (
    <div className='main__container'>
        <MainHeader />
        <main className='main__content bg-neutral-100'>
            <Outlet />
        </main>
        <MainFooter />
    </div>
  )
}

export default MainContent