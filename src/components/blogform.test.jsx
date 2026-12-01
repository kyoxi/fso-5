import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, test, expect } from 'vitest'
import BlogForm from './BlogForm'

test('calls createBlog with the right details when a new blog is created', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  const titleInput = screen.getByLabelText(/title/i)
  const authorInput = screen.getByLabelText(/author/i)
  const urlInput = screen.getByLabelText(/url/i)
  const createButton = screen.getByRole('button', { name: /create/i })

  await user.type(titleInput, 'Testing forms in React')
  await user.type(authorInput, 'Testi Kayttaja')
  await user.type(urlInput, 'https://example.com/testing-forms')
  await user.click(createButton)

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Testing forms in React',
    author: 'Testi Kayttaja',
    url: 'https://example.com/testing-forms',
  })
})