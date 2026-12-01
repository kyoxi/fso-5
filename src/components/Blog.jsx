import { useState } from 'react'

const Blog = ({ blog, onLike, onDelete, user }) => {
  const [showDetails, setShowDetails] = useState(false)

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5,
  }

  const toggleDetails = () => {
    setShowDetails(!showDetails)
  }

  const blogUserId =
    typeof blog.user === 'object' && blog.user !== null ? blog.user.id : blog.user
  const isOwner = Boolean(user && blogUserId && blogUserId === user.id)

  return (
    <div style={blogStyle}>
      <div>
        {blog.title} {blog.author}
        <button onClick={toggleDetails}>
          {showDetails ? 'hide' : 'view'}
        </button>
      </div>
      {showDetails && (
        <div>
          <div>{blog.url}</div>
          <div>
            likes {blog.likes}
            <button onClick={() => onLike(blog)}>like</button>
          </div>
          <div>{blog.user && blog.user.name}</div>
          {isOwner && (
            <button onClick={() => onDelete(blog)}>delete</button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog