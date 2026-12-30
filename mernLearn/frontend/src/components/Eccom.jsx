import axios from 'axios';
import React, { useEffect, useState } from 'react'

const Eccom = () => {
    const[product,SetProduct]=useState([]);
    const[error,setError]=useState(false);
    const[sort,setSort]=useState("");
    useEffect(()=>{
        
             const fetchProduct=async () => {
                try {
                     const response=await axios.get("https://fakestoreapi.com/products");
        SetProduct(response.data);
                } catch (error) {
                    setError("Something went Wrong");
                }
       
      
        }
     fetchProduct();
    },[])
    const sortFilter=[...product].sort((a,b)=>{
      
    return sortOrder === 'asc'
      ? a.title.localeCompare(b.title)
      : b.title.localeCompare(a.title);
  });
  sortFilter();
    
  return (
    <>
   <div className="row">
    <div className="col-sm-2">
     <select value={sort} onChange={(e)=>e.target.value}>
        <option value="">Defult</option>
        <option value="low">Low -High</option>
        <option value="high">High -Low</option>
     </select>
    </div>
    <div class="col-sm-9">

    
    <div className="row">
        
    {error && <p>{error}</p>}

    {sort.map((p) => (
        <div key={p.id} className="col-sm-4">
            <img src={p.image}  width={100}/>
            <h4>{p.title}</h4>
            <h6>{p.price}</h6>
            <p className="ellipsis">{p.description}</p>
        </div>
    ))}
    </div>
   </div>
</div>
    
   
    </>
  )
}

export default Eccom