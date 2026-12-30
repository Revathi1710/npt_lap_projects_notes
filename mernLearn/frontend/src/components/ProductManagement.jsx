import React, { useEffect } from 'react'
import axios from 'axios';
import { useState } from 'react';

const ProductManagement = () => {
    const[product,setProduct]=useState([]);
    const [title,setTitle]=useState("");
     const [description,setDescription]=useState("");
     const[error,setError]=useState("")
const [editId, setEditId] = useState(null);
const [isEditing, setIsEditing] = useState(false);    useEffect(()=>{

        const fetchProduct=async () => {
            try {
                const response=await axios.get("https://jsonplaceholder.typicode.com/posts");
            setProduct(response.data);
            } catch (error) {
                setError(error)
            }
            
        }
        fetchProduct();
    },[])
  const handleAdd = async () => {
  try {
    if (!title.trim() || !description.trim()) return;

    const response = await axios.post(
      "https://jsonplaceholder.typicode.com/posts",
      {
        title,
        body: description,
        userId: 1
      }
    );

    setProduct((prev) => [response.data, ...prev]);
    setTitle("");
    setDescription("");
  } catch (error) {
    setError(error.message);
  }
};
    const handleDelete=async (deletedItem) => {
        try {
           await axios.delete(`https://jsonplaceholder.typicode.com/posts/${deletedItem}`) 
           setProduct((prev)=>(
            prev.filter((item)=> item.id !==deletedItem)
           ))
        } catch (error) {
            
        }

    }
   const handleUpdate = async () => {
  try {
    const response = await axios.put(
      `https://jsonplaceholder.typicode.com/posts/${editId}`,
      {
        title,
        body: description,
        userId: 1
      }
    );

    setProduct((prev) =>
      prev.map((item) =>
        item.id === editId ? response.data : item
      )
    );

    setTitle("");
    setDescription("");
    setEditId(null);
    setIsEditing(false);

  } catch (error) {
    setError(error.message);
  }
};
  return (
    <>
     <div>ProductManagement</div>
     <div>
        <input type="text" value={title}  onChange={(e)=>setTitle(e.target.value)}/>
        <textarea value={description} onChange={(e)=>setDescription(e.target.value)}></textarea>
        <button onClick={handleAdd}>Submit</button>
     </div>
     {
        product.map((item)=>(
            <div key={item.id}>
                <h4>{item.title}</h4>
                  <h4>{item.body}</h4>
                  <button onClick={()=>handleUpdate(item.id)}>Edit</button>
                   <button onClick={()=>handleDelete(item.id)}>Delete</button>
            </div>
        ))
     }
    </>
   
  )
}

export default ProductManagement