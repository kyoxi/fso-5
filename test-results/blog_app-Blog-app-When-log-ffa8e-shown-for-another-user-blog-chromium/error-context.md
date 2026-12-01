# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: blog_app.spec.js >> Blog app >> When logged in >> remove button is not shown for another user blog
- Location: e2e\blog_app.spec.js:120:5

# Error details

```
AggregateError: apiRequestContext.post: connect ECONNREFUSED ::1:3003
connect ECONNREFUSED 127.0.0.1:3003
Call log:
  - → POST http://localhost:3003/api/testing/reset
    - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.6 Safari/537.36
    - accept: */*
    - accept-encoding: gzip,deflate,br

```

```
Error: expect(locator).toBeVisible() failed

Locator: getByLabel(/username/i)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByLabel(/username/i) with timeout 5000ms
  - waiting for getByLabel(/username/i)

```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | 
  3   | async function login(page, username, password) {
> 4   |   await expect(page.getByLabel(/username/i)).toBeVisible()
      |                                              ^ Error: expect(locator).toBeVisible() failed
  5   |   await page.getByLabel(/username/i).fill(username)
  6   |   await page.getByLabel(/password/i).fill(password)
  7   |   await page.getByRole('button', { name: /login/i }).click()
  8   | }
  9   | 
  10  | test.describe('Blog app', () => {
  11  |   test.beforeEach(async ({ page, request }) => {
  12  |     const resetRes = await request.post('http://localhost:3003/api/testing/reset')
  13  |     expect(resetRes.ok(), `Reset failed: ${resetRes.status()}`).toBeTruthy()
  14  | 
  15  |     const user1Res = await request.post('http://localhost:3003/api/users', {
  16  |       data: {
  17  |         name: 'Test User',
  18  |         username: 'testuser',
  19  |         password: 'secretpassword'
  20  |       }
  21  |     })
  22  |     expect(user1Res.ok(), `User1 failed: ${user1Res.status()}`).toBeTruthy()
  23  | 
  24  |     const user2Res = await request.post('http://localhost:3003/api/users', {
  25  |       data: {
  26  |         name: 'Other User',
  27  |         username: 'otheruser',
  28  |         password: 'otherpassword'
  29  |       }
  30  |     })
  31  |     expect(user2Res.ok(), `User2 failed: ${user2Res.status()}`).toBeTruthy()
  32  | 
  33  |     await page.goto('http://localhost:5173/')
  34  |   })
  35  | 
  36  |   test('Login form is shown', async ({ page }) => {
  37  |     await expect(page.getByText(/log in to application/i)).toBeVisible()
  38  |   })
  39  | 
  40  |   test('succeeds with correct credentials', async ({ page }) => {
  41  |     await login(page, 'testuser', 'secretpassword')
  42  |     await expect(page.getByText(/test user logged in/i)).toBeVisible()
  43  |   })
  44  | 
  45  |   test('fails with wrong credentials', async ({ page }) => {
  46  |     await login(page, 'testuser', 'wrongpassword')
  47  |     await expect(page.getByText(/wrong username or password/i)).toBeVisible()
  48  |   })
  49  | 
  50  |   test.describe('When logged in', () => {
  51  |     test.beforeEach(async ({ page }) => {
  52  |       await login(page, 'testuser', 'secretpassword')
  53  |       await expect(page.getByText(/test user logged in/i)).toBeVisible()
  54  |     })
  55  | 
  56  |     // Tehtävä 5.19: uuden blogin luonti
  57  |     test('a new blog can be created', async ({ page }) => {
  58  |       await page.getByRole('button', { name: /new blog/i }).click()
  59  | 
  60  |       await page.getByLabel(/title/i).fill('Full Stack Testing')
  61  |       await page.getByLabel(/author/i).fill('Matti Luukkainen')
  62  |       await page.getByLabel(/url/i).fill('https://fullstackopen.com')
  63  | 
  64  |       await page.getByRole('button', { name: /create/i }).click()
  65  | 
  66  |       await expect(page.getByText(/Full Stack Testing/i).first()).toBeVisible()
  67  |       await expect(page.getByText(/Matti Luukkainen/i).first()).toBeVisible()
  68  |     })
  69  | 
  70  |     // Tehtävä 5.20: blogista tykkääminen
  71  |     test('a blog can be liked', async ({ page }) => {
  72  |       await page.getByRole('button', { name: /new blog/i }).click()
  73  | 
  74  |       await page.getByLabel(/title/i).fill('Blog To Be Liked')
  75  |       await page.getByLabel(/author/i).fill('Test Author')
  76  |       await page.getByLabel(/url/i).fill('https://example.com/blog')
  77  | 
  78  |       await page.getByRole('button', { name: /create/i }).click()
  79  | 
  80  |       const blogItem = page
  81  |         .locator('div')
  82  |         .filter({ hasText: 'Blog To Be Liked' })
  83  |         .filter({ has: page.getByRole('button', { name: /view/i }) })
  84  |         .first()
  85  | 
  86  |       await blogItem.getByRole('button', { name: /view/i }).click()
  87  |       await blogItem.getByRole('button', { name: /like/i }).click()
  88  | 
  89  |       await expect(blogItem.getByText(/likes 1/i)).toBeVisible()
  90  |     })
  91  | 
  92  |     // Tehtävä 5.21: blogin poistaminen
  93  |     test('a blog created by the user can be deleted', async ({ page }) => {
  94  |       await page.getByRole('button', { name: /new blog/i }).click()
  95  | 
  96  |       await page.getByLabel(/title/i).fill('Blog To Delete')
  97  |       await page.getByLabel(/author/i).fill('Test Author')
  98  |       await page.getByLabel(/url/i).fill('https://example.com/delete')
  99  | 
  100 |       await page.getByRole('button', { name: /create/i }).click()
  101 | 
  102 |       const blogItem = page
  103 |         .locator('div')
  104 |         .filter({ hasText: 'Blog To Delete' })
```