import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import Blog from './Blog'

test('renders title and author, but not url, likes, or user by default', () => {
  const blog = {
    title: 'Component testing is done with react-testing-library',
    author: 'Test Author',
    url: 'https://example.com/blog',
    likes: 7,
    user: {
      id: 'user123',
      name: 'Testi Kayttaja',
      username: 'testi',
    },
  }

  render(<Blog blog={blog} />)

  expect(
    screen.getByText(/Component testing is done with react-testing-library/)
  ).toBeInTheDocument()
  expect(screen.getByText(/Test Author/)).toBeInTheDocument()

  expect(screen.queryByText('https://example.com/blog')).not.toBeInTheDocument()
  expect(screen.queryByText(/likes 7/)).not.toBeInTheDocument()
  expect(screen.queryByText('Testi Kayttaja')).not.toBeInTheDocument()
})

test('shows url, likes, and user after clicking the view button', async () => {
  const blog = {
    title: 'Component testing is done with react-testing-library',
    author: 'Test Author',
    url: 'https://example.com/blog',
    likes: 7,
    user: {
      id: 'user123',
      name: 'Testi Kayttaja',
      username: 'testi',
    },
  }

  render(<Blog blog={blog} />)

  const user = userEvent.setup()
  const viewButton = screen.getByText('view')
  await user.click(viewButton)

  expect(screen.getByText('https://example.com/blog')).toBeInTheDocument()
  expect(screen.getByText(/likes 7/)).toBeInTheDocument()
  expect(screen.getByText('Testi Kayttaja')).toBeInTheDocument()
})

test('calls onLike twice when the like button is clicked twice', async () => {
  const blog = {
    title: 'Component testing is done with react-testing-library',
    author: 'Test Author',
    url: 'https://example.com/blog',
    likes: 7,
    user: {
      id: 'user123',
      name: 'Testi Kayttaja',
      username: 'testi',
    },
  }

  const mockOnLike = vi.fn()

  render(<Blog blog={blog} onLike={mockOnLike} />)

  const user = userEvent.setup()
  const viewButton = screen.getByText('view')
  await user.click(viewButton)

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(mockOnLike).toHaveBeenCalledTimes(2)
})