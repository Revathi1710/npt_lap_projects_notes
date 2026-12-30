
import './App.css'
import Eccom from './components/Eccom'
import Product from './components/Product'
import ProductManagement from './components/ProductManagement'
import TodoList from './components/TodoList'
import UserList from './components/UserList'
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {


  return (
    <>
     {/*<Product/>*/}
     <TodoList/>
    <UserList/>
  {/*<ProductManagement/> */}  
  <Eccom/>
    </>
  )
}

export default App
