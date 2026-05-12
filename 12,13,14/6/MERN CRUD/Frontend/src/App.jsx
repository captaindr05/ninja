import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = 'http://localhost:5000'

const emptyForm = {
  name: '',
  email: '',
}

function App() {
  const [formData, setFormData] = useState(emptyForm)
  const [users, setUsers] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const isEditing = Boolean(editingId)

  const getUsers = async () => {
    try {
      const result = await axios.get(`${API_URL}/users`)
      setUsers(result.data)
    } catch (err) {
      console.log(err)
      setMessage('Unable to load users.')
    }
  }

  useEffect(() => {
    getUsers()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
    }

    if (!payload.name || !payload.email) {
      setMessage('Please enter both name and email.')
      return
    }

    try {
      setLoading(true)

      if (isEditing) {
        await axios.put(`${API_URL}/updateUser/${editingId}`, payload)
        setMessage('User updated successfully.')
      } else {
        await axios.post(`${API_URL}/addUser`, payload)
        setMessage('User added successfully.')
      }

      resetForm()
      await getUsers()
    } catch (err) {
      console.log(err)
      setMessage('Operation failed. Check backend and MongoDB.')
    } finally {
      setLoading(false)
    }
  }

  const editUser = (user) => {
    setEditingId(user._id)
    setFormData({
      name: user.name,
      email: user.email,
    })
    setMessage('')
  }

  const deleteUser = async (id) => {
    const shouldDelete = window.confirm('Delete this user?')

    if (!shouldDelete) {
      return
    }

    try {
      setLoading(true)
      setMessage('')
      await axios.delete(`${API_URL}/deleteUser/${id}`)

      if (editingId === id) {
        resetForm()
      }

      setMessage('User deleted successfully.')
      await getUsers()
    } catch (err) {
      console.log(err)
      setMessage('Unable to delete user.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <section className="toolbar">
        <div>
          <p className="eyebrow">Student Records</p>
          <h1>MERN CRUD App</h1>
        </div>
        <span className="count">{users.length} users</span>
      </section>

      <form className="form-box" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {isEditing ? 'Update User' : 'Create User'}
          </button>

          {isEditing && (
            <button type="button" className="secondary" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && <p className="message">{message}</p>}

      <section className="users-box">
        {users.length === 0 ? (
          <div className="empty-state">No users found. Create one above.</div>
        ) : (
          users.map((user) => (
            <article className="card" key={user._id}>
              <div>
                <h2>{user.name}</h2>
                <p>{user.email}</p>
              </div>

              <div className="card-actions">
                <button type="button" className="secondary" onClick={() => editUser(user)}>
                  Edit
                </button>
                <button type="button" className="danger" onClick={() => deleteUser(user._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default App
