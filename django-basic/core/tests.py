from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Post

User = get_user_model()


class BlogAPITests(APITestCase):
    def setUp(self):
        self.author = User.objects.create_user(username='author', password='StrongPass123!')
        self.other_user = User.objects.create_user(username='other', password='StrongPass123!')
        self.post = Post.objects.create(
            title='Published post', content='Text', author=self.author, is_published=True,
        )
        self.draft = Post.objects.create(
            title='Draft', content='Private text', author=self.author, is_published=False,
        )

    def authenticate_as(self, user):
        token, _ = Token.objects.get_or_create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

    def test_public_list_shows_only_published_posts(self):
        response = self.client.get('/api/posts/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item['id'] for item in response.data], [self.post.id])

    def test_public_retrieve_post_detail(self):
        response = self.client.get(f'/api/posts/{self.post.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.post.title)

    def test_public_cannot_retrieve_draft(self):
        response = self.client.get(f'/api/posts/{self.draft.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_authenticated_user_can_create_post(self):
        self.authenticate_as(self.author)
        response = self.client.post('/api/posts/', {
            'title': 'Created post', 'content': 'New text',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        post = Post.objects.get(pk=response.data['id'])
        self.assertEqual(post.author, self.author)

    def test_anonymous_user_cannot_create_post(self):
        response = self.client.post('/api/posts/', {
            'title': 'Nope', 'content': 'No text',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_author_can_update_own_post(self):
        self.authenticate_as(self.author)
        response = self.client.patch(f'/api/posts/{self.post.id}/', {'title': 'Updated'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.post.refresh_from_db()
        self.assertEqual(self.post.title, 'Updated')

    def test_other_user_cannot_update_post(self):
        self.authenticate_as(self.other_user)
        response = self.client.patch(f'/api/posts/{self.post.id}/', {'title': 'Hijacked'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_author_can_delete_own_post(self):
        self.authenticate_as(self.author)
        response = self.client.delete(f'/api/posts/{self.post.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Post.objects.filter(pk=self.post.id).exists())

    def test_user_registration_hashes_password(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'new-user', 'email': 'new@example.com', 'password': 'NewStrongPass123!'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertNotIn('password', response.data)
        user = User.objects.get(username='new-user')
        self.assertTrue(user.check_password('NewStrongPass123!'))

    def test_login_current_user_and_logout(self):
        login_response = self.client.post('/api/auth/login/', {
            'username': 'author', 'password': 'StrongPass123!',
        }, format='json')
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertIn('token', login_response.data)
        self.assertNotIn('password', login_response.data['user'])

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login_response.data['token']}")
        me_response = self.client.get('/api/auth/me/')
        self.assertEqual(me_response.status_code, status.HTTP_200_OK)
        self.assertEqual(me_response.data['username'], 'author')

        logout_response = self.client.post('/api/auth/logout/')
        self.assertEqual(logout_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Token.objects.filter(key=login_response.data['token']).exists())

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login_response.data['token']}")
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)
