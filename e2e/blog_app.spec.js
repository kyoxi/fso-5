import { test, expect } from '@playwright/test'

async function login(page, username, password) {
  await expect(page.getByLabel(/username/i)).toBeVisible()
  await page.getByLabel(/username/i).fill(username)
  await page.getByLabel(/password/i).fill(password)
  await page.getByRole('button', { name: /login/i }).click()
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    const resetRes = await request.post('http://localhost:3003/api/testing/reset')
    expect(resetRes.ok(), `Reset failed: ${resetRes.status()}`).toBeTruthy()

    const user1Res = await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Test User',
        username: 'testuser',
        password: 'secretpassword'
      }
    })
    expect(user1Res.ok(), `User1 failed: ${user1Res.status()}`).toBeTruthy()

    const user2Res = await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Other User',
        username: 'otheruser',
        password: 'otherpassword'
      }
    })
    expect(user2Res.ok(), `User2 failed: ${user2Res.status()}`).toBeTruthy()

    await page.goto('http://localhost:5173/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText(/log in to application/i)).toBeVisible()
  })

  test('succeeds with correct credentials', async ({ page }) => {
    await login(page, 'testuser', 'secretpassword')
    await expect(page.getByText(/test user logged in/i)).toBeVisible()
  })

  test('fails with wrong credentials', async ({ page }) => {
    await login(page, 'testuser', 'wrongpassword')
    await expect(page.getByText(/wrong username or password/i)).toBeVisible()
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, 'testuser', 'secretpassword')
      await expect(page.getByText(/test user logged in/i)).toBeVisible()
    })

    // Tehtävä 5.19: uuden blogin luonti
    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: /new blog/i }).click()

      await page.getByLabel(/title/i).fill('Full Stack Testing')
      await page.getByLabel(/author/i).fill('Matti Luukkainen')
      await page.getByLabel(/url/i).fill('https://fullstackopen.com')

      await page.getByRole('button', { name: /create/i }).click()

      await expect(page.getByText(/Full Stack Testing/i).first()).toBeVisible()
      await expect(page.getByText(/Matti Luukkainen/i).first()).toBeVisible()
    })

    // Tehtävä 5.20: blogista tykkääminen
    test('a blog can be liked', async ({ page }) => {
      await page.getByRole('button', { name: /new blog/i }).click()

      await page.getByLabel(/title/i).fill('Blog To Be Liked')
      await page.getByLabel(/author/i).fill('Test Author')
      await page.getByLabel(/url/i).fill('https://example.com/blog')

      await page.getByRole('button', { name: /create/i }).click()

      const blogItem = page
        .locator('div')
        .filter({ hasText: 'Blog To Be Liked' })
        .filter({ has: page.getByRole('button', { name: /view/i }) })
        .first()

      await blogItem.getByRole('button', { name: /view/i }).click()
      await blogItem.getByRole('button', { name: /like/i }).click()

      await expect(blogItem.getByText(/likes 1/i)).toBeVisible()
    })

    // Tehtävä 5.21: blogin poistaminen
    test('a blog created by the user can be deleted', async ({ page }) => {
      await page.getByRole('button', { name: /new blog/i }).click()

      await page.getByLabel(/title/i).fill('Blog To Delete')
      await page.getByLabel(/author/i).fill('Test Author')
      await page.getByLabel(/url/i).fill('https://example.com/delete')

      await page.getByRole('button', { name: /create/i }).click()

      const blogItem = page
        .locator('div')
        .filter({ hasText: 'Blog To Delete' })
        .filter({ has: page.getByRole('button', { name: /view/i }) })
        .first()

      await blogItem.getByRole('button', { name: /view/i }).click()

      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })

      await blogItem.getByRole('button', { name: /remove|delete/i }).click()

      await expect(page.getByText('Blog To Delete')).toHaveCount(0)
    })

    // Tehtävä 5.21: poistonappi ei näy toisen käyttäjän blogissa
    test('remove button is not shown for another user blog', async ({ page }) => {
      await page.getByRole('button', { name: /new blog/i }).click()

      await page.getByLabel(/title/i).fill('Test User Blog')
      await page.getByLabel(/author/i).fill('Test Author')
      await page.getByLabel(/url/i).fill('https://example.com/user-blog')

      await page.getByRole('button', { name: /create/i }).click()
      await expect(page.getByText('Test User Blog').first()).toBeVisible()

      await page.getByRole('button', { name: /logout|log out/i }).click()
      await login(page, 'otheruser', 'otherpassword')

      const blogItem = page
        .locator('div')
        .filter({ hasText: 'Test User Blog' })
        .filter({ has: page.getByRole('button', { name: /view/i }) })
        .first()

      await blogItem.getByRole('button', { name: /view/i }).click()

      await expect(blogItem.getByRole('button', { name: /remove|delete/i })).toHaveCount(0)
    })
  })
})