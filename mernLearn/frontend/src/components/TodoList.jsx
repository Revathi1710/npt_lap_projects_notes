
import React, { useState } from "react";

const TodoList = () => {
  const [task, setTask] = useState("");
  const [list, setList] = useState([]);
 const [editIndex, setEditIndex] = useState(null);

  const handleAdd = () => {
    if (task.trim() === "") {
      return;
    }

    setList([...list, task.trim()]);
    setTask("");
  };

  const handleDelete = (deletedItem) => {
    setList(list.filter((item, index) => index !== deletedItem));
  };
  const handleUpdate=()=>{
     if (task.trim() === "") {
      return;
    }

        setList(
          list.map((item,index)=>index ===editIndex? task.trim():item)
        );
   
         setTask("")
          setEditIndex(null);
  }
 
const handleEdit = (index) => {
  setTask(list[index]);
  setEditIndex(index);
};
  return (
    <>
      <h2>Todo List</h2>

      <input
        type="text"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="Enter your task"
      />
     
      {editIndex !== null ? (
  <button onClick={handleUpdate}>Update</button>
) : (
  <button onClick={handleAdd}>Add</button>
)}

     

      {list.map((item, index) => (
        <div key={index}>
          <p>{item}</p>
<button onClick={() => handleEdit(index)}>
  Edit
</button>
          <button onClick={() => handleDelete(index)}>
            Delete
          </button>
        </div>
      ))}
    </>
  );
};

export default TodoList;
