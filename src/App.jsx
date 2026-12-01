import { useState, useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate
} from 'react-router-dom'
import blogService from './services/blogs'
import loginService from './services/login'

const appStyles = `
  .app-shell {
    max-width: 820px;
    margin: 0 auto;
    padding: 16px;
    font-family: Arial, Helvetica, sans-serif;
  }

  .navbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #1565c0;
    color: #ffffff;
    padding: 14px 20px;
    border-radius: 4px;
    margin-bottom: 16px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
  }

  .navbar-brand {
    color: #ffffff;
    text-decoration: none;
    font-size: 20px;
    font-weight: 500;
  }

  .navbar-actions {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .navbar-link {
    color: #ffffff;
    text-decoration: none;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .navbar-link:hover {
    text-decoration: underline;
  }

  .navbar-logout {
    background: transparent;
    color: #ffffff;
    border: none;
    padding: 0;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .navbar-logout:hover {
    text-decoration: underline;
  }

  .notification {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-radius: 4px;
    margin-bottom: 18px;
    font-size: 14px;
  }

  .notification-success {
    background-color: #edf7ed;
    color: #1e4620;
  }

  .notification-error {
    background-color: #fdeded;
    color: #5f2120;
  }

  .notification-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    font-size: 12px;
    font-weight: bold;
    flex-shrink: 0;
  }

  .notification-success .notification-icon {
    border: 1.5px solid #2e7d32;
    color: #2e7d32;
  }

  .notification-error .notification-icon {
    border: 1.5px solid #d32f2f;
    color: #d32f2f;
  }

  .blog-card {
    background-color: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    padding: 20px 24px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  }

  .blog-title {
    margin: 0 0 12px 0;
    font-size: 24px;
    font-weight: 500;
    color: #111827;
  }

  .blog-author {
    margin-bottom: 12px;
    font-size: 15px;
    color: #4b5563;
  }

  .blog-link-row {
    margin-bottom: 12px;
    font-size: 15px;
  }

  .blog-link {
    color: #1565c0;
    text-decoration: none;
  }

  .blog-link:hover {
    text-decoration: underline;
  }

  .blog-added-by {
    margin-bottom: 14px;
    font-size: 14px;
    color: #374151;
  }

  .blog-likes-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #111827;
  }

  .blog-likes-count {
    font-weight: 500;
  }

  .btn-like {
    background-color: #ffffff;
    color: #1565c0;
    border: 1px solid #90caf9;
    border-radius: 4px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .btn-like:hover {
    background-color: #f0f7ff;
    border-color: #1565c0;
  }

  .btn-remove {
    background-color: #ffffff;
    color: #d32f2f;
    border: 1px solid #ef9a9a;
    border-radius: 4px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .btn-remove:hover {
    background-color: #fff5f5;
    border-color: #d32f2f;
  }

  .form-container {
    max-width: 360px;
  }

  .form-field {
    margin-bottom: 10px;
  }

  .form-input {
    width: 100%;
    padding: 10px 12px;
    font-size: 16px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    box-sizing: border-box;
  }

  .form-input:focus {
    outline: none;
    border-color: #1d6fe8;
  }

  .form-button {
    background-color: #1d6fe8;
    color: #ffffff;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 10px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .form-button:hover {
    background-color: #1558bd;
  }
`

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  const isError = notification.type === 'error'

  return (
    <div
      className={`notification ${isError ? 'notification-error' : 'notification-success'}`}
      role="status"
    >
      <span className="notification-icon" aria-hidden="true">
        {isError ? '!' : '✓'}
      </span>
      <span>{notification.text}</span>
    </div>
  )
}

const Menu = ({ user, handleLogout }) => (
  <nav className="navbar">
    <Link className="navbar-brand" to="/">Blog App</Link>
    <div className="navbar-actions">
      <Link className="navbar-link" to="/">blogs</Link>
      {user
        ? (
          <>
            <Link className="navbar-link" to="/create">new blog</Link>
            <button className="navbar-logout" onClick={handleLogout}>logout</button>
          </>
        )
        : <Link className="navbar-link" to="/login">login</Link>
      }
    </div>
  </nav>
)

const BlogList = ({ blogs }) => (
  <div>
    <h2>blogs</h2>
    <ul>
      {blogs.map((blog) => (
        <li key={blog.id}>
          <Link to={`/blogs/${blog.id}`}>
            {blog.title} by {blog.author}
          </Link>
        </li>
      ))}
    </ul>
  </div>
)

export const BlogView = ({ blogs, user, onLike, onDelete }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const blog = blogs.find((b) => String(b.id) === String(id))

  if (!blog) {
    return null
  }

  const creatorName = blog.user?.name || blog.user?.username || 'unknown user'
  const creatorUsername = blog.user?.username
  const canRemove = Boolean(
    user &&
    (!creatorUsername || creatorUsername === user.username)
  )

  const handleRemoveClick = async () => {
    const removed = await onDelete(blog)
    if (removed) {
      navigate('/')
    }
  }

  return (
    <div className="blog-card">
      <h2 className="blog-title">{blog.title}</h2>
      {blog.author && <div className="blog-author">by {blog.author}</div>}
      <div className="blog-link-row">
        <a className="blog-link" href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </a>
      </div>
      <div className="blog-added-by">Added by {creatorName}</div>
      <div className="blog-likes-row">
        <span className="blog-likes-count">
          {blog.likes} likes
        </span>
        {user && (
          <button className="btn-like" onClick={() => onLike(blog)}>
            like
          </button>
        )}
        {canRemove && (
          <button className="btn-remove" onClick={handleRemoveClick}>
            remove
          </button>
        )}
      </div>
    </div>
  )
}

const CreateBlogView = ({ user, onCreate }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')
  const navigate = useNavigate()

  if (!user) {
    return (
      <div>
        <h2>create new</h2>
        <p>Please <Link to="/login">log in</Link> to create a new blog.</p>
      </div>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const created = await onCreate({ title, author, url })
    if (created) {
      setTitle('')
      setAuthor('')
      setUrl('')
      navigate('/')
    }
  }

  return (
    <div className="form-container">
      <h2>create new</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <input
            className="form-input"
            type="text"
            placeholder="title"
            aria-label="title"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div className="form-field">
          <input
            className="form-input"
            type="text"
            placeholder="author"
            aria-label="author"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div className="form-field">
          <input
            className="form-input"
            type="text"
            placeholder="url"
            aria-label="url"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
          />
        </div>
        <button className="form-button" type="submit">create</button>
      </form>
    </div>
  )
}

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await onLogin({ username, password })
    if (success) {
      setUsername('')
      setPassword('')
      navigate('/')
    }
  }

  return (
    <div className="form-container">
      <h2>Log in to application</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <input
            className="form-input"
            type="text"
            placeholder="username"
            aria-label="username"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
          />
        </div>
        <div className="form-field">
          <input
            className="form-input"
            type="password"
            placeholder="password"
            aria-label="password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
          />
        </div>
        <button className="form-button" type="submit">login</button>
      </form>
    </div>
  )
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => setBlogs(initialBlogs))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const savedUser = JSON.parse(loggedUserJSON)
      setUser(savedUser)
      blogService.setToken(savedUser.token)
    }
  }, [])

  const notify = (text, type = 'success') => {
    setNotification({ text, type })
    setTimeout(() => setNotification(null), 4000)
  }

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials)
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(loggedInUser))
      blogService.setToken(loggedInUser.token)
      setUser(loggedInUser)
      notify(`welcome ${loggedInUser.name}`, 'success')
      return true
    } catch {
      notify('wrong username or password', 'error')
      return false
    }
  }

  const handleCreateBlog = async (newBlogObject) => {
    if (!user) {
      notify('log in to create a blog', 'error')
      return false
    }

    try {
      const createdBlog = await blogService.create(newBlogObject)
      const normalizedBlog = {
        ...createdBlog,
        user: createdBlog.user && typeof createdBlog.user === 'object'
          ? createdBlog.user
          : {
              id: createdBlog.user,
              username: user.username,
              name: user.name
            }
      }
      setBlogs((prev) => prev.concat(normalizedBlog))
      notify(`a new blog ${createdBlog.title} by ${createdBlog.author} added`, 'success')
      return true
    } catch {
      notify('failed to create blog', 'error')
      return false
    }
  }

  const handleLike = async (blogToLike) => {
    if (!user) {
      notify('log in to like blogs', 'error')
      return
    }

    const userId = typeof blogToLike.user === 'object'
      ? blogToLike.user?.id
      : blogToLike.user

    const updatedBlogData = {
      user: userId,
      likes: (blogToLike.likes || 0) + 1,
      author: blogToLike.author,
      title: blogToLike.title,
      url: blogToLike.url
    }

    try {
      const returnedBlog = await blogService.update(blogToLike.id, updatedBlogData)
      const normalizedBlog = {
        ...returnedBlog,
        user: returnedBlog.user && typeof returnedBlog.user === 'object'
          ? returnedBlog.user
          : blogToLike.user
      }
      setBlogs((prev) =>
        prev.map((b) => (String(b.id) === String(blogToLike.id) ? normalizedBlog : b))
      )
      notify(`you liked '${blogToLike.title}'`, 'success')
    } catch {
      notify('failed to like blog', 'error')
    }
  }

  const handleDeleteBlog = async (blogToDelete) => {
    if (!user) {
      notify('log in to remove blogs', 'error')
      return false
    }

    try {
      if (typeof blogService.remove === 'function') {
        await blogService.remove(blogToDelete.id)
      }
      setBlogs((prev) => prev.filter((b) => String(b.id) !== String(blogToDelete.id)))
      notify(`removed blog '${blogToDelete.title}'`, 'success')
      return true
    } catch {
      notify('failed to remove blog', 'error')
      return false
    }
  }

  const AppContent = () => {
    const navigate = useNavigate()

    const handleLogout = () => {
      window.localStorage.removeItem('loggedBlogappUser')
      blogService.setToken(null)
      setUser(null)
      notify('logged out', 'success')
      navigate('/')
    }

    return (
      <div className="app-shell">
        <style>{appStyles}</style>
        <Menu user={user} handleLogout={handleLogout} />
        <Notification notification={notification} />
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route path="/login" element={<LoginForm onLogin={handleLogin} />} />
          <Route
            path="/create"
            element={<CreateBlogView user={user} onCreate={handleCreateBlog} />}
          />
          <Route
            path="/blogs/:id"
            element={(
              <BlogView
                blogs={blogs}
                user={user}
                onLike={handleLike}
                onDelete={handleDeleteBlog}
              />
            )}
          />
        </Routes>
      </div>
    )
  }

  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App