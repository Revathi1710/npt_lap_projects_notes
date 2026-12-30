
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserList = () => {
  const [user, setUser] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userSearch, setUsersearch] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentpage] = useState(1);

  const userPerpage = 5;

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);

      try {
        const response = await axios.get(
          'https://jsonplaceholder.typicode.com/users'
        );
        setUser(response.data);
      } catch (error) {
        console.error(error);
        setError('Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const filteruser = user.filter((item) =>
    item.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    item.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const sortedUsers = [...filteruser].sort((user1, user2) => {
    return sortOrder === 'asc'
      ? user1.username.localeCompare(user2.username)
      : user2.username.localeCompare(user1.username);
  });

  // Pagination calculation
  const indexOfLastUser = currentPage * userPerpage;
  const indexOfFirstUser = indexOfLastUser - userPerpage;

  const currentUsers = sortedUsers.slice(
    indexOfFirstUser,
    indexOfLastUser
  );

  const totalPages = Math.ceil(sortedUsers.length / userPerpage);

  return (
    <>
      <h1>User List</h1>

      <input
        value={userSearch}
        onChange={(e) => {
          setUsersearch(e.target.value);
          setCurrentpage(1);
        }}
        placeholder="Enter username or email"
      />

      <select
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      >
        <option value="asc">A-Z</option>
        <option value="desc">Z-A</option>
      </select>

      {error ? (
        <h2>{error}</h2>
      ) : loading ? (
        <p>Loading...</p>
      ) : sortedUsers.length === 0 ? (
        <p>No users found</p>
      ) : (
        <>
          {currentUsers.map((item) => (
            <div key={item.id}>
              <span>{item.username}</span> /
              <span>{item.email}</span>
            </div>
          ))}

          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentpage(currentPage - 1)}
          >
            Previous
          </button>

          <span>
            {' '} Page {currentPage} of {totalPages} {' '}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentpage(currentPage + 1)}
          >
            Next
          </button>
        </>
      )}
    </>
  );
};

export default UserList;
