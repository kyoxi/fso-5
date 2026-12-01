import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { describe, test, expect, vi } from 'vitest'
import { BlogView } from '../App'

const sampleBlog = {
  id: 'blog123',
  title: 'React Router Notes',
  author: 'Matti Meikäläinen',
  url: 'https://example.com/react-router',
  likes: 7,
  user: {
    id: 'user1',
    username: 'matti',
    name: 'Matti Meikäläinen'
  }
}

const otherUser = {
  username: 'teppo',
  name: 'Teppo Testaaja'
}

const creatorUser = {
  username: 'matti',
  name: 'Matti Meikäläinen'
}

const renderBlogView = ({ user, onLike = vi.fn(), onDelete = vi.fn() }) =>
  render(
    <MemoryRouter initialEntries={[`/blogs/${sampleBlog.id}`]}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={(
            <BlogView
              blogs={[sampleBlog]}
              user={user}
              onLike={onLike}
              onDelete={onDelete}
            />
          )}
        />
      </Routes>
    </MemoryRouter>
  )

describe('BlogView Vitest tests', () => {
  test('renders blog info and likes for unauthenticated user without buttons', () => {
    renderBlogView({ user: null })

    expect(screen.getByText(/React Router Notes/)).toBeDefined()
    expect(screen.getByText(/Added by Matti Meikäläinen/i)).toBeDefined()
    expect(screen.getAllByText(/Matti Meikäläinen/)).toHaveLength(2)
    expect(screen.getByText('https://example.com/react-router')).toBeDefined()
    expect(screen.getByText(/7 likes/i)).toBeDefined()

    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()
  })

  test('renders like button but no remove button for logged-in non-creator', () => {
    const onLike = vi.fn()
    renderBlogView({ user: otherUser, onLike })

    expect(screen.getByText(/7 likes/i)).toBeDefined()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()

    const likeButton = screen.getByRole('button', { name: /like/i })
    fireEvent.click(likeButton)
    expect(onLike).toHaveBeenCalledTimes(1)
  })

  test('renders both like and remove buttons for blog creator', () => {
    const onDelete = vi.fn()
    renderBlogView({ user: creatorUser, onDelete })

    expect(screen.getByRole('button', { name: /like/i })).toBeDefined()

    const removeButton = screen.getByRole('button', { name: /remove/i })
    fireEvent.click(removeButton)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})